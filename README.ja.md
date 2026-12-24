# retro-game-ui

[![npm version](https://img.shields.io/npm/v/retro-game-ui.svg)](https://www.npmjs.com/package/retro-game-ui)
[![license: MIT](https://img.shields.io/npm/l/retro-game-ui.svg)](https://github.com/16bit-key/retro-game-ui/blob/main/LICENSE)
[![CI](https://github.com/16bit-key/retro-game-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/16bit-key/retro-game-ui/actions/workflows/ci.yml)

[English README](README.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/sprite-lineup.png" width="100%" alt="ドット絵風キャラクターアイコン SpriteIcon の標準グリフから選んだ10体（帽子の少年・勇者・魔法使い・騎士・スライム・ドラゴン・おばけ・猫・犬・ロボット）の横一列イラスト" />
</p>

1980〜90 年代の家庭用ゲーム機の RPG に見られた、太枠ウィンドウ型の UI 様式を再現する React コンポーネントライブラリです。ウィンドウの枠、文字送りのダイアログ、カーソル付きメニュー、ドット絵風のキャラクターアイコンといった要素を、切り替え可能なテーマとデザイントークンで提供します。

![ショーケース（テーマ classic-16）](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/showcase-classic-16.png)

## Overview (English)

retro-game-ui is a React component library that recreates the chunky window-frame UI style of classic 8-bit and 16-bit console RPGs. It provides 154 components, 20 switchable themes driven by CSS custom properties (design tokens), and animated pixel-style sprite icons. The visual core (tokens and CSS) is framework-agnostic: themes can be used with plain CSS, without React. Fonts are not bundled; only `font-family` fallbacks are specified.

```sh
npm install retro-game-ui
```

## 特徴

- **テーマ切り替え**: 見た目はすべて CSS カスタムプロパティ（デザイントークン）で決まります。祖先要素の属性を変えるだけで、収録 20 テーマへの着せ替えや、独自テーマの定義ができます。
- **フレームワーク非依存の核**: デザイントークンと CSS は React に依存しません。React を使わない場合も CSS だけで利用できます。
- **部品 154 種**: ウィンドウやフォームといった基本部品から、チャート、ゲーム風のステータス表示、ドット絵風アイコンまでを収録しています（「部品一覧」）。
- **土台レイヤー**: テーマを付けた範囲では、部品だけでなく地の色・見出し・段落・リンクなど素の HTML 要素の見た目もテーマに揃います。不要な場合は土台なしの CSS も選べます。
- **フォントは同梱しない**: `font-family` のフォールバック指定のみで、フォントの選択を利用側に残します（「フォント」）。
- **型定義と ESM / CJS**: TypeScript の型定義を同梱し、ESM と CJS の両形式で配布します。

## インストール

```sh
npm install retro-game-ui
```

要件: Node 20 以上、React 18 または 19（peerDependencies）。

## 使い方（最小例）

```tsx
import { ThemeProvider, Window, Button } from 'retro-game-ui';
import 'retro-game-ui/styles.css';

export function App() {
  return (
    <ThemeProvider theme="classic-16">
      <Window title="コマンド">
        <Button>たたかう</Button>
        <Button disabled>にげる</Button>
      </Window>
    </ThemeProvider>
  );
}
```

React を使わない場合は、CSS を読み込んで `data-rgu-theme` 属性を付けるだけで同じトークンが効きます。

```html
<link rel="stylesheet" href="./node_modules/retro-game-ui/dist/styles.css" />
<div data-rgu-theme="midnight-16">
  <!-- この配下でトークンが有効 -->
</div>
```

## テーマ

テーマは、色・枠・影・角丸・フォントなどのトークン値の集合です。収録テーマは 20 種類あります。

![テーマの切り替え](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/theme-switch.gif)

| id | 様式 |
| --- | --- |
| `classic-16`（既定） | 16bit 時代の家庭用機向けアクションアドベンチャーの装飾枠ウィンドウ風。深い紺の窓面・銅〜金系の外枠と乳白の内線の二重枠・直角 |
| `mono-4` | 4階調モノクロ携帯機の画面風。緑がかった 4 階調だけで構成し、状態色も濃淡で表す |
| `midnight-16` | 16bit 時代の RPG 風の夜色ウィンドウ。紺がかった黒地・白文字・白の二重枠・角は直角 |
| `onyx-16` | 16bit 時代の RPG 風のコマンドウィンドウ。純黒の地・白文字・角丸の白の二重枠 |
| `azure-16` | 16bit 時代の RPG 風の青グラデーション窓。青の縦グラデーションの窓面・細めの白の二重枠 |
| `classic-8` | 8bit 時代の初期 RPG 風。黒地・白の単枠・最小限の色数 |
| `mecha-8` | 8bit 時代のアクションゲームの選択画面風。青系の無機質な配色・水色と青の太く角ばった枠・項目ごとに枠の付く選択グリッド |
| `vivid-16` | 16bit 時代のアクションゲーム風の明るい様式。空色の地・白窓に赤と青の原色の二重枠・丸角・太字 |
| `pastel-16` | 16bit 時代のアクションゲーム風のやわらかい様式。パステル配色・収録テーマ中で最大の角丸・ぼかしの柔らかい影・星印のカーソル |
| `cream-16` | 携帯機時代の明るく丸みのある RPG 風。クリーム色の窓面・茶系の二重枠・大きめの角丸・明るい地 |
| `crimson-16` | 16bit 時代の暗い世界観の RPG 風。黒に近い紫の地・赤の差し色・細い単枠・角は直角 |
| `phosphor-16` | 16bit 時代の探索アクションの無機質な HUD 風。暗い緑〜水色の単色寄り配色・光る細い枠・角ばった形 |
| `royal-16` | 16bit 時代の戦略 RPG 風の濃紺グラデーション窓。濃紺の縦グラデーションの窓面・金の差し色と細い単枠 |
| `mist-16` | 3D 初期のアクションアドベンチャー風の様式。半透明の暗い窓面（地が透ける）・ぼかしの柔らかい影・丸み・金の差し色 |
| `crayon-16` | 手描き・クレヨン様式。紙白の窓面・色鉛筆の多色・茶とオーカーの二重なぞり枠・斜めの塗り目 |
| `pop-16` | 対戦ゲームのポップなメニュー様式。白窓に黒の太枠と黄色の内線・太字で大きめの文字・項目ごとに枠の付く選択グリッド |
| `gothic-16` | ゴシック様式。黒に近い紫の地・羊皮紙色の文字・金の二重の装飾枠・明朝体 |
| `velocity-16` | 近未来レースの HUD 様式。青紫の地にシアンとマゼンタの二色ネオン枠・太字・斜めの速度線 |
| `panel-16` | パズルゲーム様式。白窓に紫の太枠とピンクの内線・鮮やかで色数の多いパネル色・項目ごとに枠の付くパネル状グリッド・ハートのカーソル |
| `signal-16` | SF の通信ウィンドウ様式。暗い緑黒の地に純緑の表示色・太い二重枠・横縞のスキャンライン |

テーマ id の一覧は `THEMES` 定数（型は `ThemeId`）として export しています。既定は `DEFAULT_THEME`（`classic-16`）です。

### 切り替え方

トークンは祖先要素の `data-rgu-theme` 属性の値で切り替わります。

```html
<div data-rgu-theme="midnight-16">
  <!-- この配下でトークンが有効 -->
</div>
```

画面全体をテーマに合わせる場合は `html` 要素に付けます（`body` の余白・地の色とスクロールバーも合わせます）。

```html
<html data-rgu-theme="mono-4">
```

React では `ThemeProvider` がこの属性を付けるだけの薄いラッパーです。

```tsx
import { ThemeProvider } from 'retro-game-ui';

<ThemeProvider theme="azure-16">…</ThemeProvider>;
```

`theme` に別の id を渡せば、その id のトークン値が使われます（導入側で独自に定義したテーマの id も渡せます）。入れ子にすれば領域ごとに別テーマも使えます。

### 選択グリッド（Menu の格子並び）

`Menu` の項目は grid で並びます（既定は 1 列）。列数を指定すれば、項目を格子状に並べた選択グリッドになります。

```tsx
<Menu style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} items={items} />
```

項目間の隙間と項目ごとの枠はテーマのトークン（`--rgu-menu-item-gap`、`--rgu-menu-item-border-width`、`--rgu-menu-item-border-color`、`--rgu-menu-item-selected-border-color`）で決まります。`mecha-8` では項目ごとに枠が付き、選択中の項目の枠がアクセント色になります。他のテーマは枠なし（幅 0）です。キー操作は従来どおり上下キーで項目順に移動します（格子の上下左右の移動は未対応）。

## 土台レイヤー

`styles.css` には、部品の CSS に加えて土台レイヤー（base）が含まれます。テーマを付けた要素（テーマルート）と、その配下の素の HTML 要素の見た目をテーマに合わせます。

- テーマルート: 地の色（`--rgu-color-canvas`。ウィンドウ地の `--rgu-color-bg` とは別）、文字色、フォント（family・size・line-height・weight）。
- 配下の要素: `box-sizing: border-box`、見出し・段落・リスト・figure・blockquote・hr の余白の初期化、見出し（h1〜h6 の相対サイズ）、リストの字下げ、リンク（アクセント色・ホバーで下線）、区切り線（内枠の線）、選択範囲、フォーカスリング。
- `html` に付けた場合: `body` の余白を消して地の色を合わせ、スクロールバーの色をテーマに合わせます。

ルールは全て `[data-rgu-theme]` の配下に限定しており、テーマ範囲の外には影響しません。要素単位のルールは `:where()` で詳細度を 0 にしているため、部品の CSS や導入側の CSS が常に優先されます。

### 外し方

土台レイヤーが不要な場合（既存サイトの CSS と共存させたい等）は、`styles.css` の代わりに `styles-core.css`（テーマと部品のみ）を読み込みます。

```ts
import 'retro-game-ui/styles-core.css';
```

## 部品一覧

公開している部品は 154 種です。全テーマで見比べられるショーケースがリポジトリにあり、各部品の表示を確認できます（「デモ」）。

### ウィンドウ・重ね表示（16種）

ウィンドウ、ダイアログ、メニュー、吹き出しなど、画面に重ねて出す部品。

`Window`、`Dialog`、`Modal`、`Menu`、`PopupMenu`、`Popover`、`Popconfirm`、`Tooltip`、`BottomSheet`、`ExpansionPanels`、`FloatingWindow`、`Lightbox`、`ScrollArea`、`SlideWindow`、`Spotlight`、`Tour`

### レイアウト・ナビゲーション（18種）

画面の骨格と移動のための部品。

`ActionBar`、`AppBar`、`BottomNav`、`Breadcrumbs`、`Burger`、`Drawer`、`Fab`、`Footer`、`Menubar`、`NavLink`、`Pagination`、`Scroller`、`SpeedDial`、`Splitter`、`Stepper`、`SystemBar`、`Tabs`、`Toolbar`

### フォーム（25種）

入力と送信のための部品。

`Button`、`ButtonGroup`、`Checkbox`、`CloseButton`、`ConfirmEdit`、`CopyButton`、`Dropzone`、`Fieldset`、`FileInput`、`IconButton`、`Input`、`NumberInput`、`OtpInput`、`PasswordInput`、`PhoneInput`、`Radio`、`RadioGroup`、`RangeSlider`、`Rating`、`RichTextEditor`、`Segmented`、`Select`、`Slider`、`Switch`、`Textarea`

### 選択・入力支援（9種）

候補から選ぶための部品。

`Autocomplete`、`Cascader`、`ChipGroup`、`Combobox`、`Mentions`、`MultiSelect`、`TagsInput`、`Transfer`、`TreeSelect`

### ピッカー（4種）

日付・時刻・色を選ぶ部品。

`Calendar`、`ColorPicker`、`DatePicker`、`TimePicker`

### 基本表示（19種）

テキスト、画像、区切りなどの基本的な表示部品。

`Avatar`、`Badge`、`Card`、`Chip`、`Code`、`CodeHighlight`、`Descriptions`、`Divider`、`Highlight`、`Icon`、`Image`、`Kbd`、`List`、`Markdown`、`SpriteIcon`、`Statistic`、`Table`、`Timeline`、`Treeview`

### 指標・ゲージ（4種）

量や進み具合を表す部品。

`BarsList`、`BulletChart`、`Gauge`、`LiquidGauge`

### データ表示（17種）

表、メディア、一覧などのデータ表示部品。

`AudioPlayer`、`Carousel`、`CompareSlider`、`CurveEditor`、`DataTable`、`ImageList`、`ImageViewer`、`InfiniteScroll`、`MonthGrid`、`Parallax`、`PartyList`、`StatusPanel`、`TimeGrid`、`VideoPlayer`、`VirtualScroll`、`Watermark`、`WordCloud`

### チャート（25種）

グラフ描画の部品。いずれもテーマのトークンで色が変わる。

`AreaChart`、`BarChart`、`BoxPlot`、`BubbleChart`、`CandlestickChart`、`Chart`、`ChordDiagram`、`CirclePacking`、`CompositeChart`、`DonutChart`、`FunnelChart`、`Heatmap`、`Histogram`、`PieChart`、`RadarChart`、`RadialBarChart`、`RoseChart`、`SankeyChart`、`ScatterChart`、`Sparkline`、`SunburstChart`、`Treemap`、`VennDiagram`、`ViolinChart`、`WaterfallChart`

### チャット・AI（8種）

会話や AI とのやり取りを想定した表示部品。

`Chat`、`ChatInput`、`ChatMessage`、`ConversationList`、`Prompts`、`Suggestion`、`ThoughtChain`、`Welcome`

### フィードバック（9種）

状態や結果を知らせる部品。

`Banner`、`EmptyState`、`LoadingOverlay`、`Notification`、`ProgressCircular`、`Result`、`Skeleton`、`Snackbar`、`Spinner`

## スプライトとアイコン

### SpriteIcon（ドット絵風キャラクター）

`SpriteIcon` は、ドット絵風のキャラクターやモチーフを文字グリフで描くアイコン部品です。標準グリフは 50 種（人物・職業、モンスター、動物、記号など）で、`animate` を付けると上下動と瞬きのアニメーションが付きます。グリフはすべてこのライブラリのために描いた汎用のモチーフです。

![SpriteIcon のアニメーション](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/sprite-icon.gif)

```tsx
import { SpriteIcon } from 'retro-game-ui';

<SpriteIcon name="hero-boy" animate />;
```

標準グリフの名前一覧は `standardSpriteNames` で取得できます。独自グリフは `registerSprite` / `registerSprites` で追加できます。

### Icon（汎用アイコン）

`Icon` は、矢印や印などの汎用アイコン 13 種を同じ仕組みで描く部品です。標準の名前一覧は `standardIconNames`、追加は `registerIcon` / `registerIcons` で行います。

## フォント

フォントファイルは同梱しません。各テーマの `--rgu-font-family` は、フリーのドットフォント名を先頭に置いたフォールバックの列挙だけです。利用側でフォントを読み込めばそれが使われ、無ければ等幅系の汎用フォントで表示されます。

同梱しない理由:

- 日本語のドットフォントはグリフ数が多く、容量が大きいこと。
- フォントのライセンス管理が増えること。
- フォントの選択を利用側に残すこと。

推奨フォント（いずれもフリー）: **DotGothic16**、**PixelMplus12**。

Google Fonts から DotGothic16 を読み込む例:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap" rel="stylesheet" />
```

PixelMplus12 は配布元から入手したフォントファイルを利用側で `@font-face`（family 名 `PixelMplus12`）として登録します。

## デモ

リポジトリには 2 種類のデモページがあります。

- **ショーケース**（`demo/showcase.html`）: 部品の一覧をテーマ切り替えで見比べるページ。README の画像もこのページの撮影です
- **デモ**（`demo/index.html`）: 全テーマで同じ画面を見比べるページ（素の HTML・各部品・選択グリッドの 8 区画）

```sh
npm install
npm run build   # dist/ と demo/dist/ を生成
```

ビルド後、デモは `demo/index.html` をブラウザで直接開けます（`file://` で開けます。サーバー不要）。上部のボタンでテーマを切り替えられ、URL クエリで初期テーマを指定できます。

```
demo/index.html?theme=midnight-16
```

ショーケースは、リポジトリのルートを静的ファイルサーバーで配信して `demo/showcase.html` を開きます。

## 開発とコントリビューション

開発環境の準備、テーマ・部品の追加手順、PR の出し方は [CONTRIBUTING](CONTRIBUTING.md) を参照してください。参加にあたっては [行動規範](CODE_OF_CONDUCT.md) を守ってください。脆弱性の報告は公開 Issue ではなく [SECURITY](SECURITY.md) の手順でお願いします。

## ライセンス

MIT License です。本文は [LICENSE](LICENSE) を参照してください。
