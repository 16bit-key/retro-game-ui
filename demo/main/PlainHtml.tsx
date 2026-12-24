import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 10 };

export default function PlainHtmlSection() {
  return (
    <section className="demo-section">
      <h2>Plain HTML</h2>
      <h1>Heading 1: Adventure Log</h1>
      <p>
        This is a plain paragraph that uses no components. The base layer matches the ground color, text, and spacing to the theme.
        <a href="#top">Link example</a>is shown in the accent color, and an underline appears on hover.
      </p>
      <ul>
        <li>Healing Potion ×3</li>
        <li>Iron Sword</li>
        <li>Old map</li>
      </ul>
      <hr />
      <p>The divider (hr) is drawn with the inner-border token.</p>
    </section>
  );
}
