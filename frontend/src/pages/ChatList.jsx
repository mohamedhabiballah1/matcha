import { PageTransition } from '../components/motion/PageTransition';
import { ChatPage } from '../components/chat/ChatPage';

export default function ChatList() {
  return (
    <PageTransition>
      <ChatPage />
    </PageTransition>
  );
}
