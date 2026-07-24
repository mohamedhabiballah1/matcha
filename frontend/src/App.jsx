import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { PageShell } from './components/layout/PageShell/PageShell'
import { Logo } from './components/brand/Logo'
import { Spinner } from './components/ui/Spinner/Spinner'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SocketProvider, useSocket } from './context/SocketContext'

const Landing = lazy(() => import('./pages/Landing'))
const Register = lazy(() => import('./pages/Register'))
const Login = lazy(() => import('./pages/Login'))
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Browse = lazy(() => import('./pages/Browse'))
const Search = lazy(() => import('./pages/Search'))
const Profile = lazy(() => import('./pages/Profile'))
const ProfileEdit = lazy(() => import('./pages/ProfileEdit'))
const UserProfile = lazy(() => import('./pages/UserProfile'))
const ChatList = lazy(() => import('./pages/ChatList'))
const ChatThread = lazy(() => import('./pages/ChatThread'))
const Notifications = lazy(() => import('./pages/Notifications'))
const Settings = lazy(() => import('./pages/Settings'))
const NotFound = lazy(() => import('./pages/NotFound'))

const NAV_ITEMS = [
  { key: 'browse', label: 'Browse', to: '/browse' },
  { key: 'search', label: 'Search', to: '/search' },
  { key: 'profile', label: 'Profile', to: '/profile' },
]

function PageLoadingFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
      <Spinner size={28} />
    </div>
  )
}

// Shown instead of any route while the session bootstrap is in flight,
// so a logged-in user never sees a flash of the login page on refresh
// (DESIGN.md §11.3).
function SplashScreen() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'var(--space-4)',
      }}
    >
      <Logo variant="mark" size={48} />
      <Spinner size={24} />
    </div>
  )
}

function AppShell() {
  const { user, loading, logout } = useAuth()
  const { unreadMessages, unreadNotifications } = useSocket()

  if (loading) return <SplashScreen />

  const profilePicture = user?.pictures?.find((p) => p.is_profile)?.url

  return (
    <PageShell
      headerProps={{
        navItems: NAV_ITEMS,
        unreadMessages,
        unreadNotifications,
        user: user
          ? { name: `${user.first_name} ${user.last_name}`, avatarSrc: profilePicture }
          : null,
        userMenuItems: [
          { label: 'My profile', to: '/profile' },
          { label: 'Settings', to: '/settings' },
          { label: 'Log out', onClick: logout },
        ],
      }}
      footerProps={{
        links: [
          { label: 'Portfolio', href: 'https://habiballahmohamed.vercel.app' },
          { label: 'GitHub', href: 'https://github.com/mohamedhabiballah1' },
        ],
      }}
    >
      <Suspense fallback={<PageLoadingFallback />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify/:token" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route path="/browse" element={<ProtectedRoute><Browse /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><Search /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/profile/edit" element={<ProtectedRoute><ProfileEdit /></ProtectedRoute>} />
          <Route path="/users/:userId" element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><ChatList /></ProtectedRoute>} />
          <Route path="/chat/:userId" element={<ProtectedRoute><ChatThread /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </PageShell>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppShell />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
