import { SpriteIcon, registerSprite, standardSpriteNames } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'basic', order: 65 };

// An example of a consumer adding a glyph (a small treasure chest). The registered name is prefixed showcase- so it does not clash with the demo- prefix on the demo/main side.
registerSprite('showcase-chest', {
  grid: [
    '................',
    '..111111111111..',
    '.12222222222221.',
    '.12222222222221.',
    '.11111111111111.',
    '.13333344333331.',
    '.13333344333331.',
    '.13333333333331.',
    '.11111111111111.',
    '................',
  ],
});

// A frame-animation example (bob / blink). It is not mixed into the standard glyphs; it is registered for the showcase only.
const hopBase = [
  '................',
  '................',
  '.....111111.....',
  '....12222221....',
  '...1222222221...',
  '...1213333121...',
  '...1222222221...',
  '....12222221....',
  '.....111111.....',
  '................',
];
const hopUp = ['................', ...hopBase.slice(0, 9)];
const blinkClosed = hopBase.map((row, y) => (y === 5 ? '...1211111121...' : row));
registerSprite('showcase-hop', { grid: hopBase, frames: [hopBase, hopUp] });
registerSprite('showcase-blink', {
  grid: hopBase,
  frames: [hopBase, hopBase, hopBase, hopBase, blinkClosed],
});

export default function SpriteIconCell() {
  return (
    <Cell name="SpriteIcon">
      <div className="sc-stack">
        <div className="sc-row">
          {standardSpriteNames.map((name) => (
            <span key={name} className="sc-row" title={name}>
              <SpriteIcon name={name} scale={4} animate />
              <span>{name}</span>
            </span>
          ))}
        </div>
        <div className="sc-row">
          <SpriteIcon name="slime" scale={1} />
          <SpriteIcon name="slime" scale={2} />
          <SpriteIcon name="slime" scale={6} title="Slime" />
          <SpriteIcon name="slime" scale={4} palette={{ '2': 'var(--rgu-color-success)' }} />
          <SpriteIcon name="showcase-chest" scale={4} title="Treasure chest (registered picture)" />
        </div>
        <div className="sc-row">
          <span className="sc-row">
            <SpriteIcon name="showcase-hop" scale={6} animate frameMs={350} title="Bobs up and down (animate)" />
            <span>animate (bob)</span>
          </span>
          <span className="sc-row">
            <SpriteIcon name="showcase-blink" scale={6} animate frameMs={500} title="Blinks (animate)" />
            <span>animate (blink)</span>
          </span>
          <span className="sc-row">
            <SpriteIcon name="showcase-hop" scale={6} title="Static (no animate)" />
            <span>Static by default</span>
          </span>
        </div>
      </div>
    </Cell>
  );
}
