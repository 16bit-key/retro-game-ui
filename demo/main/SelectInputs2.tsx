import { useState } from 'react';
import { Cascader, Mentions, TagsInput, TreeSelect, Window } from '../../src/index';
import type { MentionsValue } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 120 };

export default function SelectInputs2Section() {
  const [place, setPlace] = useState<string[]>(['east', 'forest']);
  const [gearPick, setGearPick] = useState('sword');
  const [gearPicks, setGearPicks] = useState<string[]>(['sword', 'rope']);
  const [tags, setTags] = useState<string[]>(['Adventure', 'Magic']);
  const [note, setNote] = useState<MentionsValue>({ text: '', mentions: [] });
  const placeOptions = [
    {
      value: 'east',
      label: 'East',
      children: [
        { value: 'forest', label: 'Forest', children: [{ value: 'tower', label: 'Tower' }, { value: 'cave', label: 'Cave' }] },
        { value: 'lake', label: 'Lake' },
      ],
    },
    { value: 'west', label: 'West', children: [{ value: 'desert', label: 'Desert' }] },
    { value: 'north', label: 'North', disabled: true, children: [{ value: 'snow', label: 'Snow' }] },
    { value: 'village', label: 'Village' },
  ];
  const gearTree = [
    {
      value: 'weapon',
      label: 'Weapon',
      children: [
        { value: 'sword', label: 'Sword' },
        { value: 'bow', label: 'Bow', children: [{ value: 'longbow', label: 'Longbow' }] },
      ],
    },
    { value: 'armor', label: 'Armor', disabled: true },
    { value: 'tool', label: 'Items', children: [{ value: 'rope', label: 'Rope' }] },
    { value: 'key', label: 'Key' },
  ];
  const partyOptions = [
    { value: 'hero', label: 'Hero' },
    { value: 'mage', label: 'Mage' },
    { value: 'monk', label: 'Cleric' },
    { value: 'thief', label: 'Thief', disabled: true },
  ];
  return (
    <section className="demo-section">
      <h2>Selection inputs 2 (hierarchy, tree, tags, mentions)</h2>
      <Window title="Choose (continued)">
        <div className="demo-stack">
          <Cascader label="Place (follow by level)" options={placeOptions} value={place} onValueChange={setPlace} />
          <TreeSelect label="Item (one from a tree)" nodes={gearTree} value={gearPick} onValueChange={setGearPick} />
          <TreeSelect
            multiple
            label="Item (multiple from a tree)"
            nodes={gearTree}
            value={gearPicks}
            onValueChange={setGearPicks}
          />
          <TagsInput
            label="Tags (confirm with Enter or comma)"
            value={tags}
            onValueChange={setTags}
            options={[
              { value: 'Adventure', label: 'Adventure' },
              { value: 'Magic', label: 'Magic' },
              { value: 'Star', label: 'Star' },
            ]}
            placeholder="Type and press Enter"
          />
          <Mentions
            label="Comment (@ calls a party member)"
            options={partyOptions}
            value={note}
            onValueChange={setNote}
            rows={3}
          />
          <span>Called party members: {note.mentions.map((m) => m.label).join(', ') || 'None'}</span>
          <Cascader aria-label="Disabled hierarchy" options={placeOptions} disabled />
        </div>
      </Window>
    </section>
  );
}
