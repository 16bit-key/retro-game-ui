import { useState } from 'react';
import { ButtonGroup, Carousel, ConfirmEdit, DataTable, ExpansionPanels, Segmented, SlideWindow, Window } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 240 };

export default function DataDynamicSection() {
  const [partyRows, setPartyRows] = useState([
    { id: 'hero', name: 'Hero', level: 12, job: 'Warrior' },
    { id: 'mage', name: 'Mage', level: 9, job: 'Sorcerer' },
    { id: 'monk', name: 'Cleric', level: 15, job: 'Cleric' },
    { id: 'thief', name: 'Thief', level: 7, job: 'Thief' },
    { id: 'bard', name: 'Minstrel', level: 4, job: 'Poet' },
  ]);
  const [partyPick, setPartyPick] = useState<string[]>([]);
  const [slidePane, setSlidePane] = useState('one');
  const [sizePick, setSizePick] = useState('mid');
  const [lastPress, setLastPress] = useState('None');
  return (
    <section className="demo-section">
      <h2>Data and dynamic display</h2>
      <Window title="Arrange, open, send">
        <div className="demo-stack">
          <DataTable
            caption="Party (sort by heading, select by checkbox, 2 per page)"
            rowKey="id"
            selectable
            selected={partyPick}
            onSelectedChange={setPartyPick}
            pageSize={2}
            columns={[
              { key: 'name', header: 'Name', sortable: true },
              { key: 'level', header: 'Level', align: 'right', sortable: true },
              { key: 'job', header: 'Class' },
            ]}
            rows={partyRows}
          />
          <span>Chosen party members: {partyPick.join(', ') || 'None'}</span>
          <span>
            Rename:{' '}
            <ConfirmEdit
              label="Hero's name"
              value={partyRows[0]!.name}
              onConfirm={(name) => setPartyRows((rows) => rows.map((r, i) => (i === 0 ? { ...r, name } : r)))}
            />
          </span>
          <ExpansionPanels
            aria-label="Help (open one at a time)"
            defaultValue={['a']}
            items={[
              { value: 'a', title: 'How to play', content: 'Move with the directional pad and choose with the confirm button.' },
              { value: 'b', title: 'Save', content: 'You can record at any time from the menu.' },
              { value: 'c', title: 'Disabled item', content: 'It cannot be opened.', disabled: true },
            ]}
          />
          <ExpansionPanels
            aria-label="Help (multiple can be open)"
            multiple
            defaultValue={['a', 'b']}
            items={[
              { value: 'a', title: 'Weapon', content: 'Sword, bow, staff' },
              { value: 'b', title: 'Armor', content: 'Shield, armor, helmet' },
            ]}
          />
          <Carousel
            aria-label="Introduction (dots)"
            loop
            items={['First scene', 'Second scene', 'Third scene']}
          />
          <Carousel aria-label="Introduction (number)" indicator="numbers" items={['Foreword', 'Body text', 'Afterword']} />
          <Segmented
            aria-label="Face to send"
            options={[
              { value: 'one', label: 'One' },
              { value: 'two', label: 'Two' },
              { value: 'three', label: 'Three' },
            ]}
            value={slidePane}
            onValueChange={setSlidePane}
          />
          <SlideWindow
            value={slidePane}
            panes={[
              { value: 'one', content: 'This is the first face.' },
              { value: 'two', content: 'This is the second face.' },
              { value: 'three', content: 'This is the third face.' },
            ]}
          />
          <ButtonGroup
            aria-label="Controls"
            onItemClick={(v) => setLastPress(v)}
            items={[
              { value: 'new', label: 'New' },
              { value: 'open', label: 'Open' },
              { value: 'save', label: 'Save', disabled: true },
              { value: 'quit', label: 'Finish' },
            ]}
          />
          <span>Pressed: {lastPress}</span>
          <ButtonGroup
            aria-label="Size (selectable)"
            selectable
            value={sizePick}
            onValueChange={setSizePick}
            items={[
              { value: 'small', label: 'Small' },
              { value: 'mid', label: 'Normal' },
              { value: 'large', label: 'Large' },
            ]}
          />
        </div>
      </Window>
    </section>
  );
}
