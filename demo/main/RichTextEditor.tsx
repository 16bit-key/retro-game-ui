import { useState } from 'react';
import { RichTextEditor, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 550 };

export default function RichTextEditorSection() {
  const [diary, setDiary] = useState('<p>First <b>One step</b></p>');
  return (
    <section className="demo-section">
      <h2>Edit (rich text)</h2>
      <Window title="Write in the diary">
        <div className="demo-stack">
          <RichTextEditor
            label="Diary"
            placeholder="Write down today's adventure"
            value={diary}
            onValueChange={setDiary}
          />
          <span>Character count (including tags): {diary.length}</span>
          <RichTextEditor
            label="Simple (narrowing the tools)"
            tools={['bold', 'italic', 'bulletList']}
            defaultValue="<p>Short <b>Memo</b></p>"
          />
          <RichTextEditor label="Diary (invalid)" error="The body is empty" />
          <RichTextEditor label="Reading" readOnly defaultValue="<h3>Notice</h3><p>It is read-only.</p>" />
          <RichTextEditor label="Disabled diary" disabled defaultValue="<p>Cannot edit</p>" />
        </div>
      </Window>
    </section>
  );
}
