import React, { useState, useEffect } from 'react'
import api from '../api/axios'

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/super-admin/analytics')
      setAnalytics(res.data)
    } catch (err) {
      console.error('Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div style={{ padding: '40px', color: '#00d4aa' }}>Loading...</div>

  return (
    <div style={{ padding: '40px' }}>
      <h1 style={{ color: '#f1f5f9', marginBottom: '30px' }}>Platform Analytics</h1>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
        <h2 style={{ color: '#f1f5f9', marginBottom: '16px' }}>Total Gyms: {analytics?.allGyms || 0}</h2>
      </div>

      {analytics?.recentGyms && (
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px' }}>
          <h2 style={{ color: '#f1f5f9', marginBottom: '16px' }}>Recent Gyms</h2>
          {analytics.recentGyms.map((gym, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#94a3b8' }}>
              <div>
                <div style={{ color: '#f1f5f9' }}>{gym.name}</div>
                <div style={{ fontSize: '12px' }}>{gym.email}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: '#00d4aa' }}>{gym.subscriptionPlan}</div>
                <div style={{ fontSize: '12px' }}>{new Date(gym.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
