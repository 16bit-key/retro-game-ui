# retro-game-ui

[![npm version](https://img.shields.io/npm/v/retro-game-ui.svg)](https://www.npmjs.com/package/retro-game-ui)
[![license: MIT](https://img.shields.io/npm/l/retro-game-ui.svg)](https://github.com/16bit-key/retro-game-ui/blob/main/LICENSE)
[![CI](https://github.com/16bit-key/retro-game-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/16bit-key/retro-game-ui/actions/workflows/ci.yml)

[日本語版 README](README.ja.md)

<p align="center">
  <img src="https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/sprite-lineup.png" width="100%" alt="A lineup of 10 characters chosen from the standard SpriteIcon glyphs (cap boy, hero boy, mage, knight, slime, dragon, ghost, cat, dog, and robot), drawn as pixel-style character icons" />
</p>

retro-game-ui is a React component library that recreates the chunky window-frame UI style seen in console RPGs of the 1980s and 90s. It provides window frames, typewriter-style dialogs, cursor-driven menus, and pixel-style character icons, all driven by switchable themes and design tokens.

![Showcase (theme: classic-16)](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/showcase-classic-16.png)

## Overview

retro-game-ui is a React component library that recreates the chunky window-frame UI style of classic 8-bit and 16-bit console RPGs. It provides 154 components, 20 switchable themes driven by CSS custom properties (design tokens), and animated pixel-style sprite icons. The visual core (tokens and CSS) is framework-agnostic: themes can be used with plain CSS, without React. Fonts are not bundled; only `font-family` fallbacks are specified.

```sh
npm install retro-game-ui
```

## Features

- **Switchable themes**: Every visual aspect is determined by CSS custom properties (design tokens). By changing an attribute on an ancestor element, you can reskin everything with any of the 20 bundled themes, or define your own theme.
- **Framework-agnostic core**: The design tokens and CSS do not depend on React. If you do not use React, you can still use them with plain CSS.
- **154 components**: From basic building blocks such as windows and forms to charts, game-style status displays, and pixel-style icons (see "Components").
- **Base layer**: Within a themed region, not only the components but also plain HTML elements — background colors, headings, paragraphs, links — follow the theme. If you do not need it, a CSS file without the base layer is also available.
- **No bundled fonts**: Only `font-family` fallbacks are specified, leaving the choice of font up to you (see "Fonts").
- **Type definitions and ESM / CJS**: Ships with TypeScript type definitions and is distributed in both ESM and CJS formats.

## Installation

```sh
npm install retro-game-ui
```

Requirements: Node 20 or later, React 18 or 19 (peerDependencies).

## Usage (minimal example)

```tsx
import { ThemeProvider, Window, Button } from 'retro-game-ui';
import 'retro-game-ui/styles.css';

export function App() {
  return (
    <ThemeProvider theme="classic-16">
      <Window title="Commands">
        <Button>Fight</Button>
        <Button disabled>Run</Button>
      </Window>
    </ThemeProvider>
  );
}
```

If you do not use React, just load the CSS and add the `data-rgu-theme` attribute — the same tokens take effect.

```html
<link rel="stylesheet" href="./node_modules/retro-game-ui/dist/styles.css" />
<div data-rgu-theme="midnight-16">
  <!-- Tokens apply inside this element -->
</div>
```

## Themes

A theme is a set of token values: colors, frames, shadows, corner radii, fonts, and so on. The library ships with 20 themes.

![Switching themes](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/theme-switch.gif)

| id | Style |
| --- | --- |
| `classic-16` (default) | Decorative framed windows in the style of 16-bit-era console action-adventures. Deep navy window surface, a double frame with a copper-to-gold outer frame and a milky inner line, square corners |
| `mono-4` | The screen of a 4-shade monochrome handheld console. Built from only 4 greenish shades; status colors are also expressed through shading |
| `midnight-16` | Night-colored windows in the style of 16-bit-era RPGs. Bluish-black background, white text, white double frame, square corners |
| `onyx-16` | Command windows in the style of 16-bit-era RPGs. Pure black background, white text, rounded white double frame |
| `azure-16` | Blue gradient windows in the style of 16-bit-era RPGs. Vertical blue gradient window surface, thin white double frame |
| `classic-8` | Early 8-bit-era RPG style. Black background, single white frame, minimal color palette |
| `mecha-8` | Selection screens of 8-bit-era action games. Inorganic blue palette; thick, angular light-blue and blue frames; a selection grid where each item has its own frame |
| `vivid-16` | Bright style of 16-bit-era action games. Sky-blue background, white windows with a red and blue primary-color double frame, rounded corners, bold text |
| `pastel-16` | Soft style of 16-bit-era action games. Pastel palette, the largest corner radius of all bundled themes, soft blurred shadows, star-shaped cursor |
| `cream-16` | Bright, rounded RPG style of the handheld era. Cream window surface, brownish double frame, generous corner radius, bright background |
| `crimson-16` | 16-bit-era RPGs with a dark worldview. Near-black purple background, red accent color, thin single frame, square corners |
| `phosphor-16` | Inorganic HUD style of 16-bit-era exploration action games. Near-monochrome palette of dark green to cyan, thin glowing frame, angular shapes |
| `royal-16` | Deep navy gradient windows in the style of 16-bit-era strategy RPGs. Vertical deep-navy gradient window surface, gold accent color, thin single frame |
| `mist-16` | Early 3D action-adventure style. Translucent dark window surface (the background shows through), soft blurred shadows, rounded shapes, gold accent color |
| `crayon-16` | Hand-drawn crayon style. Paper-white window surface, colored-pencil multicolor palette, double-traced frame in brown and ochre, diagonal fill strokes |
| `pop-16` | Pop menu style of versus games. White windows with a thick black frame and a yellow inner line, large bold text, a selection grid where each item has its own frame |
| `gothic-16` | Gothic style. Near-black purple background, parchment-colored text, ornate gold double frame, serif typeface |
| `velocity-16` | Futuristic racing HUD style. Blue-purple background with a two-color neon frame in cyan and magenta, bold text, diagonal speed lines |
| `panel-16` | Puzzle game style. White windows with a thick purple frame and a pink inner line, vivid many-colored panel colors, a panel-like grid where each item has its own frame, heart-shaped cursor |
| `signal-16` | Sci-fi communication window style. Dark green-black background with pure green display color, thick double frame, horizontal scanlines |

The list of theme ids is exported as the `THEMES` constant (type: `ThemeId`). The default is `DEFAULT_THEME` (`classic-16`).

### Switching themes

Tokens switch based on the value of the `data-rgu-theme` attribute on an ancestor element.

```html
<div data-rgu-theme="midnight-16">
  <!-- Tokens apply inside this element -->
</div>
```

To theme the whole page, put the attribute on the `html` element (this also matches the `body` margins and background color, and the scrollbars).

```html
<html data-rgu-theme="mono-4">
```

In React, `ThemeProvider` is a thin wrapper that only sets this attribute.

```tsx
import { ThemeProvider } from 'retro-game-ui';

<ThemeProvider theme="azure-16">…</ThemeProvider>;
```

Pass a different id to `theme` and the token values for that id are used (you can also pass the id of a theme you defined yourself). By nesting providers, different regions can use different themes.

### Selection grids (grid layout for Menu)

`Menu` items are laid out in a grid (a single column by default). Specify the number of columns and the items form a selection grid.

```tsx
<Menu style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} items={items} />
```

The gaps between items and the per-item frames are determined by theme tokens (`--rgu-menu-item-gap`, `--rgu-menu-item-border-width`, `--rgu-menu-item-border-color`, `--rgu-menu-item-selected-border-color`). In `mecha-8`, each item has its own frame, and the selected item's frame takes the accent color. Other themes have no frames (width 0). Keyboard operation still moves through the items in order with the up/down keys, as before (moving in the grid's four directions is not supported).

## Base layer

`styles.css` includes a base layer in addition to the component CSS. It aligns the appearance of the themed element (the theme root) and the plain HTML elements beneath it with the theme.

- Theme root: background color (`--rgu-color-canvas`, distinct from the window background `--rgu-color-bg`), text color, font (family, size, line-height, weight).
- Descendant elements: `box-sizing: border-box`; margin resets for headings, paragraphs, lists, figures, blockquotes, and hrs; heading sizes (relative sizes for h1–h6); list indentation; links (accent color, underline on hover); horizontal rules (the inner frame line); selection; focus rings.
- When applied to `html`: removes the `body` margins and matches its background color, and matches the scrollbar colors to the theme.

All rules are scoped under `[data-rgu-theme]` and do not affect anything outside the themed region. Element-level rules use `:where()` so their specificity is 0, which means component CSS and your own CSS always take precedence.

### Removing the base layer

If you do not need the base layer (for example, to coexist with an existing site's CSS), load `styles-core.css` (themes and components only) instead of `styles.css`.

```ts
import 'retro-game-ui/styles-core.css';
```

## Components

The library provides 154 components. The repository includes a showcase where you can compare every component across all themes and check how each one looks (see "Demo").

### Windows and overlays (16)

Components displayed on top of the screen, such as windows, dialogs, menus, and speech bubbles.

`Window`, `Dialog`, `Modal`, `Menu`, `PopupMenu`, `Popover`, `Popconfirm`, `Tooltip`, `BottomSheet`, `ExpansionPanels`, `FloatingWindow`, `Lightbox`, `ScrollArea`, `SlideWindow`, `Spotlight`, `Tour`

### Layout and navigation (18)

Components for page structure and movement.

`ActionBar`, `AppBar`, `BottomNav`, `Breadcrumbs`, `Burger`, `Drawer`, `Fab`, `Footer`, `Menubar`, `NavLink`, `Pagination`, `Scroller`, `SpeedDial`, `Splitter`, `Stepper`, `SystemBar`, `Tabs`, `Toolbar`

### Forms (25)

Components for input and submission.

`Button`, `ButtonGroup`, `Checkbox`, `CloseButton`, `ConfirmEdit`, `CopyButton`, `Dropzone`, `Fieldset`, `FileInput`, `IconButton`, `Input`, `NumberInput`, `OtpInput`, `PasswordInput`, `PhoneInput`, `Radio`, `RadioGroup`, `RangeSlider`, `Rating`, `RichTextEditor`, `Segmented`, `Select`, `Slider`, `Switch`, `Textarea`

### Selection and input assistance (9)

Components for choosing from candidates.

`Autocomplete`, `Cascader`, `ChipGroup`, `Combobox`, `Mentions`, `MultiSelect`, `TagsInput`, `Transfer`, `TreeSelect`

### Pickers (4)

Components for picking dates, times, and colors.

`Calendar`, `ColorPicker`, `DatePicker`, `TimePicker`

### Basic display (19)

Basic display components for text, images, dividers, and the like.

`Avatar`, `Badge`, `Card`, `Chip`, `Code`, `CodeHighlight`, `Descriptions`, `Divider`, `Highlight`, `Icon`, `Image`, `Kbd`, `List`, `Markdown`, `SpriteIcon`, `Statistic`, `Table`, `Timeline`, `Treeview`

### Indicators and gauges (4)

Components that represent amounts and progress.

`BarsList`, `BulletChart`, `Gauge`, `LiquidGauge`

### Data display (17)

Data display components such as tables, media, and lists.

`AudioPlayer`, `Carousel`, `CompareSlider`, `CurveEditor`, `DataTable`, `ImageList`, `ImageViewer`, `InfiniteScroll`, `MonthGrid`, `Parallax`, `PartyList`, `StatusPanel`, `TimeGrid`, `VideoPlayer`, `VirtualScroll`, `Watermark`, `WordCloud`

### Charts (25)

Chart-drawing components. All of them change color with the theme tokens.

`AreaChart`, `BarChart`, `BoxPlot`, `BubbleChart`, `CandlestickChart`, `Chart`, `ChordDiagram`, `CirclePacking`, `CompositeChart`, `DonutChart`, `FunnelChart`, `Heatmap`, `Histogram`, `PieChart`, `RadarChart`, `RadialBarChart`, `RoseChart`, `SankeyChart`, `ScatterChart`, `Sparkline`, `SunburstChart`, `Treemap`, `VennDiagram`, `ViolinChart`, `WaterfallChart`

### Chat and AI (8)

Display components designed for conversations and interactions with AI.

`Chat`, `ChatInput`, `ChatMessage`, `ConversationList`, `Prompts`, `Suggestion`, `ThoughtChain`, `Welcome`

### Feedback (9)

Components that communicate state and results.

`Banner`, `EmptyState`, `LoadingOverlay`, `Notification`, `ProgressCircular`, `Result`, `Skeleton`, `Snackbar`, `Spinner`

## Sprites and icons

### SpriteIcon (pixel-style characters)

`SpriteIcon` is an icon component that draws pixel-style characters and motifs as character glyphs. It provides 50 standard glyphs (people and professions, monsters, animals, symbols, and more), and adding `animate` gives them a bobbing and blinking animation. All glyphs are generic motifs drawn for this library.

![SpriteIcon animation](https://raw.githubusercontent.com/16bit-key/retro-game-ui/main/docs/images/sprite-icon.gif)

```tsx
import { SpriteIcon } from 'retro-game-ui';

<SpriteIcon name="hero-boy" animate />;
```

The list of standard glyph names is available via `standardSpriteNames`. You can add your own glyphs with `registerSprite` / `registerSprites`.

### Icon (general-purpose icons)

`Icon` is a component that draws 13 general-purpose icons — arrows, marks, and the like — with the same mechanism. The list of standard names is `standardIconNames`; add your own with `registerIcon` / `registerIcons`.

## Fonts

No font files are bundled. Each theme's `--rgu-font-family` is only a list of fallbacks that starts with free dot-matrix font names. If you load a font on your side, it will be used; if not, text is displayed in a generic monospace font.

Reasons for not bundling fonts:

- Japanese dot-matrix fonts have many glyphs and are large in size.
- It would add font license management.
- It leaves the choice of font up to the user.

Recommended fonts (all free): **DotGothic16**, **PixelMplus12**.

Example of loading DotGothic16 from Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap" rel="stylesheet" />
```

For PixelMplus12, obtain the font files from the distributor and register them on your side with `@font-face` (family name `PixelMplus12`).

## Demo

The repository contains two kinds of demo pages.

- **Showcase** (`demo/showcase.html`): A page for comparing the list of components across themes. The images in this README were captured from this page.
- **Demo** (`demo/index.html`): A page for comparing the same screen across all themes (8 sections: plain HTML, individual components, selection grids).

```sh
npm install
npm run build   # generates dist/ and demo/dist/
```

After building, you can open the demo by opening `demo/index.html` directly in a browser (it works over `file://`; no server is needed). Buttons at the top switch the theme, and you can specify the initial theme with a URL query.

```
demo/index.html?theme=midnight-16
```

For the showcase, serve the repository root with a static file server and open `demo/showcase.html`.

## Development and contributing

For setting up the development environment, how to add themes and components, and how to submit a pull request, see [CONTRIBUTING](CONTRIBUTING.md). When participating, please follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a vulnerability, please follow the procedure in [SECURITY](SECURITY.md) instead of opening a public issue.

## License

MIT License. See [LICENSE](LICENSE) for the full text.
