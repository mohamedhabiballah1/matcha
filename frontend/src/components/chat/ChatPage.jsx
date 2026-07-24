import { useParams } from 'react-router-dom';
import { ConversationList } from './ConversationList';
import { MessageThread } from './MessageThread';
import { EmptyState } from '../ui/EmptyState/EmptyState';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import './ChatPage.css';

/**
 * Renders for both /chat and /chat/:userId - the two routes exist
 * (DESIGN.md §7) but share one layout that behaves differently per
 * breakpoint (§9.3):
 * - <md: two ROUTES, not two panes. /chat shows the full-screen list,
 *   /chat/:userId shows the full-screen thread with a back button.
 * - >=md: split view, sidebar list + active thread, both always visible.
 *   Navigating to /chat/:userId just highlights the selected
 *   conversation instead of leaving the list.
 */
export function ChatPage() {
  const { userId } = useParams();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (!isDesktop) {
    return (
      <div className="matcha-chat-page matcha-chat-page--mobile">
        {userId ? <MessageThread userId={userId} showBack /> : <ConversationList activeUserId={userId} />}
      </div>
    );
  }

  return (
    <div className="matcha-chat-page matcha-chat-page--desktop">
      <aside className="matcha-chat-page__sidebar">
        <ConversationList activeUserId={userId} />
      </aside>
      <div className="matcha-chat-page__main">
        {userId ? (
          <MessageThread userId={userId} />
        ) : (
          <EmptyState
            title="Select a conversation"
            description="Pick someone from the list to start chatting."
          />
        )}
      </div>
    </div>
  );
}
