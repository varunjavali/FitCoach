import React, { useEffect, useState } from 'react'
import api from '../api/axios'

const c = {
  page: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    marginBottom: '28px',
  },
  card: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: { fontSize: '13px', color: '#64748b', fontWeight: '500' },
  value: { fontSize: '30px', fontWeight: '800', color: '#f1f5f9' },
  sub: { fontSize: '12px', color: '#475569' },
  icon: {
    width: '40px', height: '40px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: '18px', marginBottom: '8px',
  },
  sectionTitle: {
    fontSize: '18px', fontWeight: '700', color: '#f1f5f9',
    marginBottom: '16px',
  },
  table: {
    width: '100%', borderCollapse: 'collapse',
    fontSize: '14px',
  },
  th: {
    padding: '12px 16px', textAlign: 'left',
    color: '#64748b', fontWeight: '600', fontSize: '12px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  },
  td: {
    padding: '14px 16px',
    borderBottom: '1px solid rgba(255,255,255,0.04)',
    color: '#cbd5e1',
  },
  badge: (active) => ({
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600',
    background: active ? 'rgba(0,212,170,0.12)' : 'rgba(239,68,68,0.12)',
    color: active ? '#00d4aa' : '#f87171',
  }),
}

const StatCard = ({ icon, label, value, sub, color }) => (
  <div style={c.card}>
    <div style={{ ...c.icon, background: color + '18' }}>
      <span style={{ color }}>{icon}</span>
    </div>
    <div style={c.label}>{label}</div>
    <div style={c.value}>{value ?? '—'}</div>
    {sub && <div style={c.sub}>{sub}</div>}
  </div>
)

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/gym/dashboard').catch(() => ({ data: {} })),
      api.get('/gym/clients').catch(() => ({ data: [] })),
    ]).then(([dashRes, clientsRes]) => {
      setData(dashRes.data)
      const arr = Array.isArray(clientsRes.data)
        ? clientsRes.data
        : clientsRes.data?.clients || []
      setClients(arr.slice(0, 8))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ color: '#00d4aa', fontSize: '16px' }}>Loading dashboard…</div>
      </div>
    )
  }

  return (
    <div style={c.page}>
      <h2 style={{ fontSize: '24px', fontWeight: '800', color: '#f1f5f9', marginBottom: '24px' }}>
        📊 Dashboard Overview
      </h2>

      <div style={c.grid}>
        <StatCard icon="👥" label="Total Clients" value={data?.totalClients ?? clients.length} color="#0ea5e9" />
        <StatCard icon="✅" label="Active Members" value={data?.activeMembers} color="#00d4aa" />
        <StatCard icon="⚠️" label="Expiring Soon" value={data?.expiringSoon} color="#f59e0b" />
        <StatCard icon="❌" label="Expired" value={data?.expiredMembers} color="#ef4444" />
        <StatCard icon="💰" label="Monthly Revenue" value={data?.monthlyRevenue != null ? `₹${Number(data.monthlyRevenue).toLocaleString()}` : '—'} color="#a855f7" />
        <StatCard icon="📋" label="Total Trainers" value={data?.totalTrainers} color="#06b6d4" />
      </div>

      <div style={{ ...c.card, marginBottom: '0' }}>
        <div style={c.sectionTitle}>🏃 Recent Clients</div>
        {clients.length === 0 ? (
          <p style={{ color: '#475569', fontSize: '14px' }}>No clients found.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={c.table}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Goal', 'Trainer', 'Status', 'Joined'].map(h => (
                    <th key={h} style={c.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clients.map((cl) => (
                  <tr key={cl._id}>
                    <td style={c.td}>{cl.name}</td>
                    <td style={c.td}>{cl.email}</td>
                    <td style={c.td}>{cl.goal || '—'}</td>
                    <td style={c.td}>{cl.trainer?.name || '—'}</td>
                    <td style={c.td}>
                      <span style={c.badge(cl.membershipStatus === 'Active')}>
                        {cl.membershipStatus || 'Unknown'}
                      </span>
                    </td>
                    <td style={c.td}>{cl.createdAt ? new Date(cl.createdAt).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
