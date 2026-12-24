#!/usr/bin/env node
// 登録ファイル（中央の一覧）を部品ディレクトリの走査から生成する。
//
//   node scripts/generate-registry.mjs          生成物を書き出す（npm run generate）
//   node scripts/generate-registry.mjs --check  生成物が最新か検査する（差分があれば終了コード 1。テストから呼ぶ）
//
// 生成物（手で編集しない）:
//   src/index.ts                公開 export。src/theme・src/components・src/utils の各モジュールの export を集める
//   src/styles/index.css        テーマ → 土台レイヤー（base） → 部品 の @import
//   src/styles/core.css         index.css から土台レイヤーを除いた @import
//   demo/main/registry.ts       デモページ（demo/main.tsx）の区画の一覧
//   demo/showcase/registry.ts   ショーケース（demo/showcase.tsx）のセルの一覧
//
// 部品側に置く宣言:
//   - 公開しない export には JSDoc の `@internal` を付ける。モジュール全体を公開しない場合は
//     ファイル先頭の行コメントを `// @internal-module <理由>` にする。
//   - 部品 CSS が他の部品 CSS より後に読まれる必要がある場合（同じ要素に重なるルールの優先を保つ）、
//     そのファイルのコメントに `@after <ファイル名>.css ...` を書く。部品 CSS の並びは名前順を基本とし、
//     `@after` の制約を満たすように並べ替える。
//   - テーマの並びは THEMES（src/theme/ThemeProvider.tsx）の順。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const list = (dir, pattern) =>
  readdirSync(join(root, dir))
    .filter((f) => pattern.test(f))
    .sort(byCodePoint);

/** ロケールに依存しない並び（環境差で生成物が揺れないように）。 */
function byCodePoint(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

class RegistryError extends Error {}

// ───────────────────────── src/index.ts ─────────────────────────

const hasExport = (node) =>
  (ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
const hasDefault = (node) =>
  (ts.canHaveModifiers(node) ? ts.getModifiers(node) : undefined)?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword) ?? false;

/** 文の直前のコメントに `@internal` があるか（`@internal-module` は除く）。 */
function isInternal(source, node) {
  const comments = ts.getLeadingCommentRanges(source.text, node.getFullStart()) ?? [];
  return comments.some((c) => /@internal(?![-\w])/.test(source.text.slice(c.pos, c.end)));
}

/** モジュールの公開 export（値と型）を宣言順に集める。 */
function moduleExports(path) {
  const text = read(path);
  if (/^\/\/ @internal-module\b/.test(text)) return null;
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const values = [];
  const types = [];
  const add = (into, name) => {
    if (!into.includes(name)) into.push(name);
  };
  for (const node of source.statements) {
    if (ts.isExportAssignment(node)) throw new RegistryError(`${path}: export default は使わない（名前つき export にする）`);
    if (ts.isExportDeclaration(node)) {
      if (!node.exportClause || !ts.isNamedExports(node.exportClause)) {
        throw new RegistryError(`${path}: export * は使わない（公開する名前を明示する）`);
      }
      if (isInternal(source, node)) continue;
      for (const el of node.exportClause.elements) add(node.isTypeOnly || el.isTypeOnly ? types : values, el.name.text);
      continue;
    }
    if (!hasExport(node) || isInternal(source, node)) continue;
    if (hasDefault(node)) throw new RegistryError(`${path}: export default は使わない（名前つき export にする）`);
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) add(types, node.name.text);
    else if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isEnumDeclaration(node)) add(values, node.name.text);
    else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) throw new RegistryError(`${path}: 分割代入の export は使わない`);
        add(values, decl.name.text);
      }
    } else throw new RegistryError(`${path}: 未対応の export（${ts.SyntaxKind[node.kind]}）`);
  }
  return { values, types };
}

function exportLine(keyword, names, from) {
  const oneLine = `${keyword} { ${names.join(', ')} } from '${from}';`;
  if (oneLine.length <= 120) return oneLine;
  return `${keyword} {\n${names.map((n) => `  ${n},`).join('\n')}\n} from '${from}';`;
}

function generateIndexTs() {
  const modules = [
    ...list('src/theme', /^[^.]+\.tsx?$/).map((f) => `src/theme/${f}`),
    ...list('src/components', /^[^.]+\.tsx?$/).map((f) => `src/components/${f}`),
    ...list('src/utils', /^[^.]+\.tsx?$/).map((f) => `src/utils/${f}`),
  ];
  const lines = [
    '// Generated automatically (npm run generate / scripts/generate-registry.mjs). Do not edit by hand.',
    '// Collects the exports of every module under src/theme, src/components, and src/utils. To keep an export unpublished, mark it with @internal in its JSDoc;',
    '// to keep a whole module unpublished, write `// @internal-module` at the top of the file.',
  ];
  const seen = new Map();
  for (const path of modules) {
    const exp = moduleExports(path);
    if (!exp) continue;
    const from = './' + path.slice('src/'.length).replace(/\.tsx?$/, '');
    for (const name of [...exp.values, ...exp.types]) {
      if (seen.has(name)) throw new RegistryError(`公開名 ${name} が ${seen.get(name)} と ${path} で重複している`);
      seen.set(name, path);
    }
    if (exp.values.length) lines.push(exportLine('export', exp.values, from));
    if (exp.types.length) lines.push(exportLine('export type', exp.types, from));
  }
  return lines.join('\n') + '\n';
}

// ───────────────────────── src/styles/index.css・core.css ─────────────────────────

/** THEMES（src/theme/ThemeProvider.tsx）の並び。 */
function themeOrder() {
  const path = 'src/theme/ThemeProvider.tsx';
  const source = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
  for (const node of source.statements) {
    if (!ts.isVariableStatement(node)) continue;
    for (const decl of node.declarationList.declarations) {
      if (!ts.isIdentifier(decl.name) || decl.name.text !== 'THEMES' || !decl.initializer) continue;
      let init = decl.initializer;
      if (ts.isAsExpression(init)) init = init.expression;
      if (!ts.isArrayLiteralExpression(init)) break;
      return init.elements.map((el) => {
        if (!ts.isStringLiteral(el)) throw new RegistryError(`${path}: THEMES は文字列リテラルの配列にする`);
        return el.text;
      });
    }
  }
  throw new RegistryError(`${path}: THEMES が見つからない`);
}

/** 部品 CSS の並び: 名前順を基本に、各ファイルの `@after` 宣言を満たす（同順位は名前順）。 */
function componentCssOrder() {
  const files = list('src/styles/components', /\.css$/);
  const after = new Map();
  for (const file of files) {
    const deps = new Set();
    for (const comment of read(`src/styles/components/${file}`).match(/\/\*[\s\S]*?\*\//g) ?? []) {
      for (const m of comment.matchAll(/@after((?:\s+[a-z0-9-]+\.css)+)/g)) {
        for (const dep of m[1].trim().split(/\s+/)) {
          if (!files.includes(dep)) throw new RegistryError(`components/${file}: @after の ${dep} が存在しない`);
          if (dep === file) throw new RegistryError(`components/${file}: @after に自分自身を書いている`);
          deps.add(dep);
        }
      }
    }
    after.set(file, deps);
  }
  const remaining = new Set(files);
  const order = [];
  while (remaining.size) {
    const next = [...remaining].find((f) => [...after.get(f)].every((d) => !remaining.has(d)));
    if (!next) throw new RegistryError(`部品 CSS の @after が循環している: ${[...remaining].join(', ')}`);
    order.push(next);
    remaining.delete(next);
  }
  return order;
}

function generateCss() {
  const themes = themeOrder();
  const themeFiles = list('src/styles/themes', /\.css$/).map((f) => f.replace(/\.css$/, ''));
  const missing = themeFiles.filter((t) => !themes.includes(t));
  const extra = themes.filter((t) => !themeFiles.includes(t));
  if (missing.length) throw new RegistryError(`THEMES に無いテーマファイルがある: ${missing.join(', ')}（src/theme/ThemeProvider.tsx の THEMES に足す）`);
  if (extra.length) throw new RegistryError(`THEMES にあるがファイルが無いテーマ: ${extra.join(', ')}`);
  const themeImports = themes.map((t) => `@import './themes/${t}.css';`);
  const componentImports = componentCssOrder().map((f) => `@import './components/${f}';`);
  const generated = [
    ' * Generated automatically (npm run generate / scripts/generate-registry.mjs). Do not edit by hand.',
    ' * Themes follow the order of THEMES (src/theme/ThemeProvider.tsx). Components are ordered by name,',
    ' * arranged to satisfy the `@after` declarations of the component CSS files (CSS that must be loaded earlier).',
  ];
  const index = [
    '/*',
    ' * Everything included (dist/styles.css): loads themes, then the base layer, then components.',
    ' * The variant without the base layer is core.css (dist/styles-core.css).',
    ...generated,
    ' */',
    '',
    '/* Themes (sets of token values) */',
    ...themeImports,
    '',
    '/* Base layer (the theme root and the plain HTML elements under it) */',
    "@import './base.css';",
    '',
    '/* Components */',
    ...componentImports,
  ];
  const core = [
    '/*',
    ' * Variant without the base layer (dist/styles-core.css): themes and components only.',
    ' * Use this when the host app manages the look of the theme root and plain HTML elements itself.',
    ...generated,
    ' */',
    '',
    '/* Themes (sets of token values) */',
    ...themeImports,
    '',
    '/* Components */',
    ...componentImports,
  ];
  return { index: index.join('\n') + '\n', core: core.join('\n') + '\n' };
}

// ───────────────────────── demo/main/registry.ts・demo/showcase/registry.ts ─────────────────────────

/** 1 ファイル 1 区画（PascalCase の .tsx）を集める。並びは各ファイルの meta.order で実行時に決める。 */
function generateDemoRegistry(dir, typeName, description) {
  const entries = list(dir, /^[A-Z][A-Za-z0-9]*\.tsx$/).map((f) => f.replace(/\.tsx$/, ''));
  return [
    `// Generated automatically (npm run generate / scripts/generate-registry.mjs). Do not edit by hand.`,
    `// ${description}`,
    `import type { ${typeName} } from './shared';`,
    ...entries.map((name) => `import * as ${name} from './${name}';`),
    '',
    `export const entries: ${typeName}[] = [`,
    ...entries.map((name) => `  ${name},`),
    '];',
    '',
  ].join('\n');
}

// ───────────────────────── 書き出し・検査 ─────────────────────────

export function generateAll() {
  const css = generateCss();
  return {
    'src/index.ts': generateIndexTs(),
    'src/styles/index.css': css.index,
    'src/styles/core.css': css.core,
    'demo/main/registry.ts': generateDemoRegistry(
      'demo/main',
      'DemoSectionEntry',
      'Demo page sections (one section per PascalCase .tsx file in demo/main/). Display order comes from each file\'s meta.order.',
    ),
    'demo/showcase/registry.ts': generateDemoRegistry(
      'demo/showcase',
      'ShowcaseCellEntry',
      'Showcase cells (one component per PascalCase .tsx file in demo/showcase/). Category and display order come from each file\'s meta.',
    ),
  };
}

function main() {
  const check = process.argv.includes('--check');
  let outputs;
  try {
    outputs = generateAll();
  } catch (e) {
    if (e instanceof RegistryError) {
      console.error(`generate-registry: ${e.message}`);
      process.exit(2);
    }
    throw e;
  }
  const stale = [];
  for (const [path, content] of Object.entries(outputs)) {
    let current = null;
    try {
      current = read(path);
    } catch {
      current = null;
    }
    if (current === content) continue;
    stale.push(path);
    if (!check) writeFileSync(join(root, path), content);
  }
  if (check) {
    if (stale.length) {
      console.error(`generate-registry: 生成物が古い: ${stale.join(', ')}\n  npm run generate を実行して、生成物をコミットする。`);
      process.exit(1);
    }
    console.log('generate-registry: 生成物は最新');
  } else {
    console.log(stale.length ? `generate-registry: 更新 ${stale.join(', ')}` : 'generate-registry: 変更なし');
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
