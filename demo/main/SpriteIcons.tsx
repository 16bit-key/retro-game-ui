import { SpriteIcon, Window, registerSprite, standardSpriteNames } from '../../src/index';
import type { DemoSectionMeta } from './shared';

// An example of a consumer adding a glyph (a small treasure chest)
registerSprite('demo-chest', {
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

// A frame-animation example (2-frame bob / blink). It is not mixed into the standard glyphs; it is registered for the demo only.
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
const hopUp = ['................', ...hopBase.slice(0, 9)].slice(0, 10);
const blinkOpen = hopBase;
const blinkClosed = hopBase.map((row, y) => (y === 5 ? '...1211111121...' : row));
registerSprite('demo-hop', { grid: hopBase, frames: [hopBase, hopUp] });
registerSprite('demo-blink', {
  grid: blinkOpen,
  frames: [blinkOpen, blinkOpen, blinkOpen, blinkOpen, blinkClosed],
});

export const meta: DemoSectionMeta = { order: 250 };

export default function SpriteIconsSection() {
  return (
    <section className="demo-section">
      <h2>Pixel art icon</h2>
      <Window title="Pixel art">
        <div className="demo-stack">
          <div className="demo-row">
            {standardSpriteNames.map((name) => (
              <span key={name} className="demo-row" title={name}>
                <SpriteIcon name={name} scale={4} animate />
                <span>{name}</span>
              </span>
            ))}
          </div>
          <div className="demo-row">
            <SpriteIcon name="slime" scale={1} />
            <SpriteIcon name="slime" scale={2} />
            <SpriteIcon name="slime" scale={6} title="Slime" />
            <SpriteIcon name="demo-chest" scale={4} title="Treasure chest (registered picture)" />
            <SpriteIcon name="slime" scale={4} palette={{ '2': 'var(--rgu-color-success)' }} />
          </div>
          <div className="demo-row">
            <span className="demo-row">
              <SpriteIcon name="demo-hop" scale={6} animate frameMs={350} title="Bobs up and down (animate)" />
              <span>animate (2-frame bob)</span>
            </span>
            <span className="demo-row">
              <SpriteIcon name="demo-blink" scale={6} animate frameMs={500} title="Blinks (animate)" />
              <span>animate (blink)</span>
            </span>
            <span className="demo-row">
              <SpriteIcon name="demo-hop" scale={6} title="Static (no animate)" />
              <span>Static by default</span>
            </span>
          </div>
        </div>
      </Window>
    </section>
  );
}
