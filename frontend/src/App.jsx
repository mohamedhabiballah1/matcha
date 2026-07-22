import { useState, useEffect } from 'react'
import Profile from './pages/Profile'

function App() {
  const [health, setHealth] = useState(null)
  const [currentPage, setCurrentPage] = useState('home')

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setHealth(data))
      .catch(err => console.error('Health check failed:', err))
  }, [])

  const renderPage = () => {
    switch (currentPage) {
      case 'profile':
        return <Profile />
      default:
        return (
          <main>
            <h2>Coming Soon</h2>
            <p>The dating app for 42 students.</p>
            
            {health ? (
              <div style={{ 
                padding: '1rem', 
                backgroundColor: '#f0f0f0', 
                borderRadius: '8px',
                marginTop: '1rem'
              }}>
                <h3>API Health Check:</h3>
                <pre>{JSON.stringify(health, null, 2)}</pre>
              </div>
            ) : (
              <p>Loading health status...</p>
            )}
          </main>
        )
    }
  }

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ borderBottom: '1px solid #ccc', paddingBottom: '1rem', marginBottom: '1rem' }}>
        <h1>Matcha</h1>
        <p>Because love, too, can be industrialized.</p>
        <nav style={{ marginTop: '1rem' }}>
          <button onClick={() => setCurrentPage('home')}>Home</button>
          <button onClick={() => setCurrentPage('profile')}>Profile</button>
        </nav>
      </header>
      
      {renderPage()}

      <footer style={{ 
        borderTop: '1px solid #ccc', 
        paddingTop: '1rem', 
        marginTop: '2rem',
        color: '#666'
      }}>
        <p>Matcha © 2024 — 42 School Project</p>
      </footer>
    </div>
  )
}

export default App
