import { PageTransition } from '../components/motion/PageTransition';
import { ChatPage } from '../components/chat/ChatPage';

export default function ChatThread() {
  return (
    <PageTransition>
      <ChatPage />
    </PageTransition>
  );
}
