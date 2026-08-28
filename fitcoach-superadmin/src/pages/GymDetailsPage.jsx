import React, { useState, useEffect } from 'react'
import api from '../api/axios'

export default function GymDetailsPage({ gymId, onBack }) {
  const [gym, setGym] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    fetchGym()
  }, [gymId])

  const fetchGym = async () => {
    try {
      const res = await api.get(`/super-admin/gyms/${gymId}`)
      setGym(res.data)
      setFormData(res.data)
    } catch (err) {
      console.error('Failed to load gym')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    try {
      const res = await api.put(`/super-admin/gyms/${gymId}`, formData)
      setGym(res.data.gym)
      setEditing(false)
      alert('Gym updated successfully')
    } catch (err) {
      alert('Failed to update gym')
    }
  }

  const handleToggleStatus = async () => {
    try {
      const res = await api.put(`/super-admin/gyms/${gymId}/status`, { isActive: !gym.isActive })
      setGym(res.data.gym)
      alert(`Gym ${res.data.gym.isActive ? 'activated' : 'deactivated'} successfully`)
    } catch (err) {
      alert('Failed to update status')
    }
  }

  if (loading) return <div style={{ padding: '40px', color: '#00d4aa' }}>Loading...</div>
  if (!gym) return <div style={{ padding: '40px', color: '#f87171' }}>Gym not found</div>

  return (
    <div style={{ padding: '40px' }}>
      <button onClick={onBack} style={{ marginBottom: '24px', padding: '8px 16px', background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', borderRadius: '6px', color: '#00d4aa', cursor: 'pointer' }}>← Back</button>

      <h1 style={{ color: '#f1f5f9', marginBottom: '24px' }}>{gym.name}</h1>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px', maxWidth: '500px' }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Email</label>
          <input
            type="email"
            value={formData.email || ''}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            disabled={!editing}
            style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#f1f5f9' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Subscription Plan</label>
          <select
            value={formData.subscriptionPlan || 'Basic'}
            onChange={(e) => setFormData({ ...formData, subscriptionPlan: e.target.value })}
            disabled={!editing}
            style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#f1f5f9' }}
          >
            <option>Basic</option>
            <option>Pro</option>
            <option>Enterprise</option>
          </select>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Status: {gym.isActive ? '✅ Active' : '❌ Inactive'}</label>
          <button onClick={handleToggleStatus} style={{ padding: '8px 16px', background: gym.isActive ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)', border: '1px solid ' + (gym.isActive ? '#ef4444' : '#10b981'), borderRadius: '6px', color: gym.isActive ? '#ef4444' : '#10b981', cursor: 'pointer' }}>
            {gym.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          {!editing ? (
            <button onClick={() => setEditing(true)} style={{ padding: '8px 16px', background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', borderRadius: '6px', color: '#00d4aa', cursor: 'pointer' }}>Edit</button>
          ) : (
            <>
              <button onClick={handleUpdate} style={{ padding: '8px 16px', background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', borderRadius: '6px', color: '#00d4aa', cursor: 'pointer' }}>Save</button>
              <button onClick={() => { setEditing(false); setFormData(gym); }} style={{ padding: '8px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
