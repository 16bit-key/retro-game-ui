import { useState } from 'react';
import { Chat, ChatInput, ChatMessage, Dropzone, FileInput, ImageViewer, InfiniteScroll, PhoneInput, Transfer, Window, WordCloud } from '../../src/index';
import type { PhoneInputValue } from '../../src/index';
import type { DemoSectionMeta } from './shared';

export const meta: DemoSectionMeta = { order: 130 };

export default function SelectInputs3Section() {
  const [members, setMembers] = useState<string[]>(['mage']);
  const [chatLog, setChatLog] = useState<string[]>(['Hello. Welcome.']);
  const [phone, setPhone] = useState<PhoneInputValue>({ country: 'jp', number: '' });
  const [word, setWord] = useState<string | null>('Dragon');
  const [dropped, setDropped] = useState<string[]>([]);
  const [items, setItems] = useState(10);
  const [itemsLoading, setItemsLoading] = useState(false);
  const viewerSrc =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='160'><rect width='240' height='160' fill='#486'/><circle cx='120' cy='80' r='50' fill='#fc6'/><path d='M0 160L80 90L140 140L190 100L240 160Z' fill='#234'/></svg>",
    );
  const memberOptions = [
    { value: 'hero', label: 'Hero' },
    { value: 'mage', label: 'Mage' },
    { value: 'monk', label: 'Cleric' },
    { value: 'thief', label: 'Thief' },
    { value: 'bard', label: 'Minstrel', disabled: true },
  ];
  const phoneCountries = [
    { value: 'jp', label: 'Japan', prefix: '+81' },
    { value: 'us', label: 'United States', prefix: '+1' },
    { value: 'gb', label: 'United Kingdom', prefix: '+44' },
  ];
  return (
    <section className="demo-section">
      <h2>Selection inputs 3 (transfer, file, phone number)</h2>
      <Window title="Choose (and continue)">
        <div className="demo-stack">
          <Transfer
            aria-label="Party"
            options={memberOptions}
            value={members}
            onValueChange={setMembers}
            titles={{ source: 'In town', target: 'Party' }}
          />
          <span>Party: {members.join(', ') || 'None'}</span>
          <FileInput label="File (multiple allowed)" multiple />
          <FileInput label="Disabled file" disabled />
          <Dropzone multiple onDrop={(files) => setDropped(files.map((f) => f.name))}>
            Drop a file here (or click to choose)
          </Dropzone>
          <span>Received file: {dropped.join(', ') || 'None'}</span>
          <Dropzone disabled>Disabled receiver</Dropzone>
          <PhoneInput label="Phone" countries={phoneCountries} value={phone} onValueChange={setPhone} />
          <PhoneInput label="Phone (invalid)" countries={phoneCountries} error="The number format is wrong" />
          <PhoneInput label="Disabled phone" countries={phoneCountries} disabled />
          <Chat aria-label="Conversation log">
            <ChatMessage from="system">Start today's conversation</ChatMessage>
            <ChatMessage author="Guide" time="10:00">
              Welcome. What would you like to do?
            </ChatMessage>
            {chatLog.map((text, i) => (
              <ChatMessage key={i} from="self" author="You" time="10:01">
                {text}
              </ChatMessage>
            ))}
            <ChatMessage author="Guide" streaming>
              Thinking
            </ChatMessage>
          </Chat>
          <ChatInput
            aria-label="Message"
            placeholder="Type a message"
            onSend={(t) => setChatLog((l) => [...l, t])}
          />
          <ChatInput aria-label="Disabled message" disabled defaultValue="Cannot send" />
          <InfiniteScroll
            scrollable
            label="Item list"
            style={{ height: '12rem' }}
            hasMore={items < 30}
            loading={itemsLoading}
            onLoadMore={() => {
              setItemsLoading(true);
              setTimeout(() => {
                setItems((n) => n + 10);
                setItemsLoading(false);
              }, 500);
            }}
          >
            {Array.from({ length: items }, (_, i) => (
              <div key={i}>Items {i + 1}</div>
            ))}
          </InfiniteScroll>
          <WordCloud
            aria-label="Frequent words"
            words={[
              { text: 'Dragon', weight: 42 },
              { text: 'Magic', weight: 30 },
              { text: 'Adventure', weight: 18 },
              { text: 'Treasure', weight: 11 },
              { text: 'Inn', weight: 5 },
              { text: 'Key', weight: 2 },
            ]}
            value={word}
            onValueChange={setWord}
          />
          <span>Chosen word: {word ?? 'None'}</span>
          <WordCloud
            aria-label="Frequent words (read only)"
            sortByWeight
            words={[
              { text: 'Hero', weight: 9 },
              { text: 'Demon King', weight: 20 },
              { text: 'Village', weight: 4 },
            ]}
          />
          <WordCloud aria-label="Disabled word" disabled words={[{ text: 'Secret', weight: 3 }, { text: 'Seal', weight: 8 }]} />
          <ImageViewer src={viewerSrc} alt="Sample picture" />
          <ImageViewer src={viewerSrc} alt="Disabled image viewer" disabled />
        </div>
      </Window>
    </section>
  );
}
