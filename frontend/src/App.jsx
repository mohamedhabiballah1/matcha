import { useState, useEffect, useCallback } from 'react'
import Profile from './pages/Profile'
import Browse from './pages/Browse'
import Search from './pages/Search'
import ProfileView from './pages/ProfileView'
import Chat from './pages/Chat'
import Notifications from './components/Notifications'
import { chatAPI, notificationAPI } from './api/client'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [viewingUserId, setViewingUserId] = useState(null)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [error, setError] = useState(null)

  const fetchUnreadCounts = useCallback(async () => {
    try {
      const [msgData, notifData] = await Promise.all([
        chatAPI.getUnreadCount().catch(() => ({ count: 0 })),
        notificationAPI.getUnreadCount().catch(() => ({ count: 0 }))
      ]);
      setUnreadMessages(msgData.count || 0);
      setUnreadNotifications(notifData.count || 0);
    } catch {
      // silent fail — counts will stay at last known value
    }
  }, []);

  useEffect(() => {
    fetchUnreadCounts();
    const interval = setInterval(fetchUnreadCounts, 15000);
    return () => clearInterval(interval);
  }, [fetchUnreadCounts]);

  const viewProfile = (userId) => {
    setViewingUserId(userId)
    setCurrentPage('viewProfile')
  }

  const goBack = () => {
    setViewingUserId(null)
    setCurrentPage('browse')
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'profile':
        return <Profile />
      case 'browse':
        return <Browse onViewProfile={viewProfile} />
      case 'search':
        return <Search onViewProfile={viewProfile} />
      case 'viewProfile':
        return <ProfileView userId={viewingUserId} onBack={goBack} />
      case 'chat':
        return <Chat onViewProfile={viewProfile} />
      case 'notifications':
        return <Notifications onViewProfile={viewProfile} />
      default:
        return (
          <div className="page" style={{ textAlign: 'center', paddingTop: '4rem' }}>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Matcha</h1>
            <p className="text-muted" style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>
              Because love, too, can be industrialized.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="primary" onClick={() => setCurrentPage('browse')}>Browse</button>
              <button onClick={() => setCurrentPage('search')}>Search</button>
            </div>
          </div>
        )
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {error && (
        <div className="toast error" onClick={() => setError(null)}>
          {error}
        </div>
      )}
      
      <header style={{
        borderBottom: '1px solid var(--color-border)',
        background: 'var(--color-surface)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0.75rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <button
            onClick={() => setCurrentPage('home')}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.25rem',
              fontWeight: '700',
              color: 'var(--color-accent)',
              padding: 0
            }}
          >
            Matcha
          </button>
          
          <nav style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
            {[
              { key: 'browse', label: 'Browse' },
              { key: 'search', label: 'Search' },
              { key: 'chat', label: 'Chat', badge: unreadMessages },
              { key: 'notifications', label: 'Alerts', badge: unreadNotifications },
              { key: 'profile', label: 'Profile' }
            ].map(item => (
              <button
                key={item.key}
                onClick={() => setCurrentPage(item.key)}
                style={{
                  position: 'relative',
                  background: currentPage === item.key ? 'var(--color-surface-hover)' : 'transparent',
                  borderColor: currentPage === item.key ? 'var(--color-accent)' : 'transparent',
                  color: currentPage === item.key ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  fontSize: '0.85rem',
                  padding: '0.5rem 0.75rem'
                }}
              >
                {item.label}
                {item.badge > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '2px',
                    right: '2px',
                    backgroundColor: 'var(--color-danger)',
                    color: 'white',
                    borderRadius: '50%',
                    minWidth: '16px',
                    height: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.6rem',
                    fontWeight: '700',
                    padding: '0 4px'
                  }}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </header>
      
      <main style={{ flex: 1 }}>
        {renderPage()}
      </main>

      <footer style={{
        borderTop: '1px solid var(--color-border)',
        padding: '1rem 1.5rem',
        textAlign: 'center',
        color: 'var(--color-text-muted)',
        fontSize: '0.75rem'
      }}>
        Matcha © 2024 — 42 School Project
      </footer>
    </div>
  )
}

export default App
