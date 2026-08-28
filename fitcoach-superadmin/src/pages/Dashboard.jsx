import React, { useState, useEffect } from 'react'
import api from '../api/axios'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/super-admin/dashboard')
      setStats(res.data)
    } catch (err) {
      setError('Failed to load dashboard')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div style={{ padding: '40px', color: '#00d4aa' }}>Loading...</div>
  if (error) return <div style={{ padding: '40px', color: '#f87171' }}>Error: {error}</div>

  const statBoxes = [
    { label: 'Total Gyms', value: stats?.totalGyms || 0, icon: '🏢' },
    { label: 'Active Gyms', value: stats?.activeGyms || 0, icon: '✅' },
    { label: 'Inactive Gyms', value: stats?.inactiveGyms || 0, icon: '❌' },
  ]

  return (
    <div style={{ padding: '40px' }}>
      <h1 style={{ color: '#f1f5f9', marginBottom: '30px' }}>Platform Dashboard</h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        {statBoxes.map((box, i) => (
          <div key={i} style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            padding: '24px',
          }}>
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>{box.icon}</div>
            <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{box.label}</div>
            <div style={{ color: '#00d4aa', fontSize: '32px', fontWeight: '700' }}>{box.value}</div>
          </div>
        ))}
      </div>

      {stats?.subscriptionStats && (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ color: '#f1f5f9', marginBottom: '16px' }}>Subscription Plans</h2>
          {stats.subscriptionStats.map((stat, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', color: '#94a3b8' }}>
              <span>{stat._id || 'Unknown'}</span>
              <span style={{ color: '#00d4aa' }}>{stat.count}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
