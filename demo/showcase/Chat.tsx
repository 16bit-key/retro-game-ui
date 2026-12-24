import { Chat, ChatMessage } from '../../src/index';
import type { ShowcaseCellMeta } from './shared';
import { Cell } from './shared';
import { useSharedState } from '../useSharedState';

export const meta: ShowcaseCellMeta = { category: 'data', order: 80 };

export default function ChatCell() {
  const [chatLog] = useSharedState<string[]>('chatLog', ['Hello. Welcome.']);
  return (
    <Cell name="Chat">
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
      </Chat>
    </Cell>
  );
}
