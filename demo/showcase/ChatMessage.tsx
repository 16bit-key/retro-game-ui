import { Chat, ChatMessage } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';

export const meta: ShowcaseCellMeta = { category: 'data', order: 90 };

export default function ChatMessageCell() {
  return (
    <Cell name="ChatMessage">
      <Chat aria-label="Message type">
        <ChatMessage author="Guide" time="10:00">
          Another person's message
        </ChatMessage>
        <ChatMessage from="self" author="You" time="10:01">
          Your message
        </ChatMessage>
        <ChatMessage author="Guide" streaming>
          Thinking
        </ChatMessage>
      </Chat>
    </Cell>
  );
}
