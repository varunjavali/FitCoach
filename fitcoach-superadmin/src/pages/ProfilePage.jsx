import React, { useState, useEffect } from 'react'
import api from '../api/axios'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({})

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      const res = await api.get('/super-admin/profile')
      setProfile(res.data)
      setFormData(res.data)
    } catch (err) {
      console.error('Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async () => {
    try {
      await api.put('/super-admin/profile', formData)
      setProfile(formData)
      setEditing(false)
      alert('Profile updated successfully')
    } catch (err) {
      alert('Failed to update profile')
    }
  }

  if (loading) return <div style={{ padding: '40px', color: '#00d4aa' }}>Loading...</div>

  return (
    <div style={{ padding: '40px' }}>
      <h1 style={{ color: '#f1f5f9', marginBottom: '24px' }}>My Profile</h1>

      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px', maxWidth: '500px' }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Name</label>
          <input
            type="text"
            value={formData.name || ''}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            disabled={!editing}
            style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#f1f5f9' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Email</label>
          <input
            type="email"
            value={formData.email || ''}
            disabled
            style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#94a3b8' }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ color: '#94a3b8', fontSize: '12px', display: 'block', marginBottom: '4px' }}>Phone</label>
          <input
            type="text"
            value={formData.phone || ''}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            disabled={!editing}
            style={{ width: '100%', padding: '8px 12px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#f1f5f9' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
          {!editing ? (
            <button onClick={() => setEditing(true)} style={{ padding: '8px 16px', background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', borderRadius: '6px', color: '#00d4aa', cursor: 'pointer' }}>Edit</button>
          ) : (
            <>
              <button onClick={handleUpdate} style={{ padding: '8px 16px', background: 'rgba(0,212,170,0.1)', border: '1px solid #00d4aa', borderRadius: '6px', color: '#00d4aa', cursor: 'pointer' }}>Save</button>
              <button onClick={() => { setEditing(false); setFormData(profile); }} style={{ padding: '8px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid #ef4444', borderRadius: '6px', color: '#ef4444', cursor: 'pointer' }}>Cancel</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
