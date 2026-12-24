import { ChatInput } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'data', order: 100 };

export default function ChatInputCell() {
  const [, setChatLog] = useSharedState<string[]>('chatLog', ['Hello. Welcome.']);
  return (
    <Cell name="ChatInput">
      <ChatInput aria-label="Message" placeholder="Type a message (added to the Chat above)" onSend={(t) => setChatLog((l) => [...l, t])} />
    </Cell>
  );
}
