import React, { useState, useEffect } from 'react'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import GymsPage from './pages/GymsPage'
import GymDetailsPage from './pages/GymDetailsPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ProfilePage from './pages/ProfilePage'

const NAV = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'gyms', icon: '🏢', label: 'Gyms' },
  { id: 'analytics', icon: '📈', label: 'Analytics' },
  { id: 'profile', icon: '👤', label: 'Profile' },
]

const styles = {
  app: { display: 'flex', minHeight: '100vh', background: '#0f1117' },
  sidebar: {
    width: '240px',
    minHeight: '100vh',
    background: 'rgba(255,255,255,0.03)',
    borderRight: '1px solid rgba(255,255,255,0.07)',
    display: 'flex',
    flexDirection: 'column',
    position: 'fixed',
    top: 0, bottom: 0, left: 0,
    zIndex: 100,
  },
  logo: {
    padding: '24px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  logoText: {
    fontSize: '20px', fontWeight: '800',
    background: 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  logoSub: { fontSize: '11px', color: '#475569', marginTop: '2px' },
  nav: { flex: 1, padding: '12px 0' },
  navItem: (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 20px',
    margin: '2px 8px',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: active ? '600' : '400',
    color: active ? '#f1f5f9' : '#64748b',
    background: active ? 'rgba(0,212,170,0.1)' : 'transparent',
    border: active ? '1px solid rgba(0,212,170,0.2)' : '1px solid transparent',
    transition: 'all 0.15s',
  }),
  userBox: {
    padding: '16px 20px',
    borderTop: '1px solid rgba(255,255,255,0.07)',
  },
  userName: { fontSize: '13px', fontWeight: '600', color: '#f1f5f9', marginBottom: '2px' },
  userEmail: { fontSize: '11px', color: '#475569', wordBreak: 'break-all' },
  logoutBtn: {
    marginTop: '10px', width: '100%', padding: '8px',
    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: '8px', color: '#f87171', fontSize: '13px', fontWeight: '600',
    cursor: 'pointer', fontFamily: 'Inter,sans-serif',
  },
  main: { marginLeft: '240px', flex: 1, minHeight: '100vh' },
}

function AppShell({ superAdminData, onLogout }) {
  const [page, setPage] = useState('dashboard')
  const [gymId, setGymId] = useState(null)

  const pages = {
    dashboard: <Dashboard />,
    gyms: <GymsPage onSelectGym={(id) => { setGymId(id); setPage('gym-details'); }} />,
    'gym-details': <GymDetailsPage gymId={gymId} onBack={() => setPage('gyms')} />,
    analytics: <AnalyticsPage />,
    profile: <ProfilePage />,
  }

  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoText}>👑 FitCoach</div>
          <div style={styles.logoSub}>Super Admin</div>
        </div>

        <nav style={styles.nav}>
          {NAV.map(({ id, icon, label }) => (
            <div
              key={id}
              style={styles.navItem(page === id)}
              onClick={() => setPage(id)}
            >
              <span style={{ fontSize: '16px' }}>{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </nav>

        <div style={styles.userBox}>
          <div style={styles.userName}>{superAdminData?.superAdmin?.name || 'Super Admin'}</div>
          <div style={styles.userEmail}>{superAdminData?.superAdmin?.email || ''}</div>
          <button style={styles.logoutBtn} onClick={onLogout}>⎋ Logout</button>
        </div>
      </div>

      <main style={styles.main}>
        {pages[page] || <Dashboard />}
      </main>
    </div>
  )
}

export default function App() {
  const [auth, setAuth] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('superAdminToken')
    const admin = localStorage.getItem('superAdmin')
    if (token) {
      try {
        setAuth({ token, superAdmin: JSON.parse(admin || '{}') })
      } catch { localStorage.removeItem('superAdmin') }
    }
    setChecking(false)
  }, [])

  const handleLogin = (data) => setAuth(data)

  const handleLogout = () => {
    localStorage.removeItem('superAdminToken')
    localStorage.removeItem('superAdmin')
    setAuth(null)
  }

  if (checking) {
    return (
      <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f1117' }}>
        <div style={{ color:'#00d4aa' }}>Loading…</div>
      </div>
    )
  }

  if (!auth) return <LoginPage onLogin={handleLogin} />
  return <AppShell superAdminData={auth} onLogout={handleLogout} />
}
