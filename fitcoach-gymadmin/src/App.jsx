import React, { useState, useEffect } from 'react'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import ClientsPage from './pages/ClientsPage'
import TrainersPage from './pages/TrainersPage'
import PaymentsPage from './pages/PaymentsPage'
import StaffPage from './pages/StaffPage'
import BannersPage from './pages/BannersPage'
import { hasPermission } from './utils/permissions'

const ALL_NAV = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard', perm: 'dashboard.view' },
  { id: 'banners',   icon: '📢', label: 'Banners & Ads', perm: 'dashboard.view' },
  { id: 'clients',   icon: '👥', label: 'Clients',   perm: 'clients.view' },
  { id: 'trainers',  icon: '🏋️', label: 'Trainers',  perm: 'trainers.view' },
  { id: 'payments',  icon: '💳', label: 'Payments',  perm: 'payments.view' },
  { id: 'staff',     icon: '🔑', label: 'Staff & Roles', perm: 'staff.view' },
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

function AccessDeniedView() {
  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ fontSize: '64px', marginBottom: '16px' }}>🔒</div>
      <h2 style={{ fontSize: '28px', fontWeight: '800', color: '#f87171', marginBottom: '12px' }}>
        403 Access Denied
      </h2>
      <p style={{ color: '#94a3b8', fontSize: '15px', lineHeight: '1.6' }}>
        You do not have permission to access this resource. Please contact your Gym Administrator to request permission.
      </p>
    </div>
  )
}

function AppShell({ adminData, onLogout }) {
  const [page, setPage] = useState('dashboard')
  const gym = adminData?.gym || {}
  const permissions = adminData?.permissions || {}
  const role = adminData?.role || 'Owner'

  const availableNav = ALL_NAV.filter((n) => hasPermission(permissions, n.perm))

  const renderPage = () => {
    const navItem = ALL_NAV.find((n) => n.id === page)
    if (navItem && !hasPermission(permissions, navItem.perm)) {
      return <AccessDeniedView />
    }

    switch (page) {
      case 'dashboard':
        return <Dashboard currentPermissions={permissions} />
      case 'banners':
        return <BannersPage />
      case 'clients':
        return <ClientsPage currentPermissions={permissions} />
      case 'trainers':
        return <TrainersPage currentPermissions={permissions} />
      case 'payments':
        return <PaymentsPage currentPermissions={permissions} />
      case 'staff':
        return <StaffPage currentPermissions={permissions} />
      default:
        return <Dashboard currentPermissions={permissions} />
    }
  }

  return (
    <div style={styles.app}>
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <div style={styles.logoText}>🏋️ FitCoach</div>
          <div style={styles.logoSub}>Gym Admin Panel ({role})</div>
        </div>

        <nav style={styles.nav}>
          {availableNav.map(({ id, icon, label }) => (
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
          <div style={styles.userName}>{gym.staffName || gym.name || 'Gym Admin'}</div>
          <div style={styles.userEmail}>{gym.staffEmail || gym.email || ''}</div>
          <button style={styles.logoutBtn} onClick={onLogout}>⎋ Logout</button>
        </div>
      </div>

      <main style={styles.main}>
        {renderPage()}
      </main>
    </div>
  )
}

import { ToastProvider } from './components/common/Toast'
import OfflineBanner from './components/common/OfflineBanner'

export default function App() {
  const [auth, setAuth] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('gymToken')
    const admin = localStorage.getItem('gymAdmin')
    const permissions = localStorage.getItem('gymPermissions')
    const role = localStorage.getItem('gymRole')

    if (token) {
      try {
        setAuth({
          token,
          gym: JSON.parse(admin || '{}'),
          permissions: permissions ? JSON.parse(permissions) : null,
          role: role || 'Owner',
        })
      } catch {
        localStorage.removeItem('gymAdmin')
      }
    }
    setChecking(false)
  }, [])

  const handleLogin = (data) => {
    setAuth({
      token: data.token,
      gym: data.gym,
      permissions: data.permissions || null,
      role: data.role || 'Owner',
    })
  }

  const handleLogout = () => {
    localStorage.removeItem('gymToken')
    localStorage.removeItem('gymAdmin')
    localStorage.removeItem('gymPermissions')
    localStorage.removeItem('gymRole')
    setAuth(null)
  }

  if (checking) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
        <div style={{ color: '#00d4aa' }}>Loading…</div>
      </div>
    )
  }

  return (
    <ToastProvider>
      <OfflineBanner />
      {!auth ? <LoginPage onLogin={handleLogin} /> : <AppShell adminData={auth} onLogout={handleLogout} />}
    </ToastProvider>
  )
}
