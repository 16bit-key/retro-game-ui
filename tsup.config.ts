import { defineConfig } from 'tsup';

export default defineConfig([
  {
    entry: { index: 'src/index.ts' },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    external: ['react', 'react-dom', 'react/jsx-runtime'],
  },
  {
    // CSS（トークン・テーマ・部品）は dist/styles.css に 1 本へまとめる
    // dist/styles-core.css は土台レイヤー（base）を含まない版
    entry: { styles: 'src/styles/index.css', 'styles-core': 'src/styles/core.css' },
    minify: false,
  },
  {
    // デモページ（demo/index.html）とショーケース（demo/showcase.html）から読む。file:// で開けるよう iife にし、React もバンドルに含める。
    entry: { main: 'demo/main.tsx', showcase: 'demo/showcase.tsx' },
    outDir: 'demo/dist',
    format: ['iife'],
    platform: 'browser',
    target: 'es2020',
    noExternal: [/.*/],
    define: { 'process.env.NODE_ENV': '"production"' },
    minify: true,
    clean: true,
    esbuildOptions(options) {
      options.jsx = 'automatic';
    },
    outExtension: () => ({ js: '.js' }),
  },
]);
