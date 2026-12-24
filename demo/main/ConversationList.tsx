import { useState } from 'react';
import { ConversationList, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 440 };

export default function ConversationListSection() {
  const [talk, setTalk] = useState('inn');
  const talkItems = [
    { value: 'inn', label: 'Innkeeper', description: 'Take your time and rest', meta: '12:40', unread: 2 },
    { value: 'guild', label: 'Guild Reception', description: 'A new job has come in', meta: 'Yesterday', unread: 12 },
    { value: 'smith', label: "Blacksmith's Daughter", description: 'The weapon repair is finished', meta: 'Monday' },
    { value: 'old', label: 'Former party member', description: 'Cannot connect', meta: 'Last month', disabled: true },
  ];
  return (
    <section className="demo-section">
      <h2>Conversation list</h2>
      <Window title="Speak">
        <div className="demo-stack">
          <ConversationList aria-label="Conversation" items={talkItems} value={talk} onValueChange={setTalk} />
          <span>Chosen conversation: {talk}</span>
        </div>
      </Window>
    </section>
  );
}
