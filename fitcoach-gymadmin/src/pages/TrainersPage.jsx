import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { hasPermission } from '../utils/permissions'
import { SkeletonTable } from '../components/common/SkeletonLoader'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'
import NoSearchResults from '../components/common/NoSearchResults'

const s = {
  page: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#f1f5f9' },
  search: {
    padding: '10px 16px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
    color: '#f1f5f9', fontSize: '14px', outline: 'none', width: '280px',
    fontFamily: 'Inter,sans-serif',
  },
  btn: {
    padding: '10px 20px', background: 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
    border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600',
    fontSize: '14px', cursor: 'pointer', fontFamily: 'Inter,sans-serif',
    display: 'inline-flex', alignItems: 'center', gap: '6px',
  },
  actionBtn: (bg, color) => ({
    padding: '6px 12px', background: bg, border: 'none', borderRadius: '6px',
    color: color, fontWeight: '600', fontSize: '12px', cursor: 'pointer',
    fontFamily: 'Inter,sans-serif', transition: 'all 0.15s ease',
  }),
  card: { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: { padding: '12px 16px', textAlign: 'left', color: '#64748b', fontWeight: '600', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.07)' },
  td: { padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#cbd5e1' },
  badge: (ok) => ({ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', background: ok ? 'rgba(0,212,170,0.12)' : 'rgba(239,68,68,0.12)', color: ok ? '#00d4aa' : '#f87171' }),
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalBox: { background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' },
  input: { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none', fontFamily: 'Inter,sans-serif', marginBottom: '12px' },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px', fontWeight: '500' },
}

const EMPTY_FORM = { name: '', email: '', phone: '', password: '', gender: 'Male', specialization: '', experience: '' }

export default function TrainersPage({ currentPermissions }) {
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [search, setSearch] = useState('')

  const canCreate = hasPermission(currentPermissions, 'trainers.create')
  const canEdit = hasPermission(currentPermissions, 'trainers.edit')
  const canDelete = hasPermission(currentPermissions, 'trainers.delete')
  
  const [modal, setModal] = useState(null) // 'add' | 'edit' | null
  const [selectedTrainer, setSelectedTrainer] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)
  
  // Credentials modal state after creation
  const [createdAccount, setCreatedAccount] = useState(null)
  const [copied, setCopied] = useState(false)

  const load = async () => {
    setLoading(true)
    setFetchError('')
    try {
      const r = await api.get('/gym/trainers')
      const arr = Array.isArray(r.data) ? r.data : r.data?.trainers || []
      setTrainers(arr)
    } catch (err) {
      setFetchError(err.response?.data?.message || 'Failed to load trainers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleOpenAdd = () => {
    setSelectedTrainer(null)
    setForm(EMPTY_FORM)
    setError('')
    setModal('add')
  }

  const handleOpenEdit = (t) => {
    setSelectedTrainer(t)
    setForm({
      name: t.name || '',
      email: t.email || '',
      phone: t.phone || '',
      password: '',
      gender: t.gender || 'Male',
      specialization: t.specialization || '',
      experience: t.experience !== undefined && t.experience !== null ? String(t.experience) : '',
    })
    setError('')
    setModal('edit')
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        specialization: form.specialization,
        experience: form.experience !== '' ? Number(form.experience) : 0,
      }

      if (form.password) {
        payload.password = form.password
      }

      if (modal === 'add') {
        const res = await api.post('/gym/trainers', payload)
        const passwordUsed = res.data?.temporaryPassword || form.password
        setCreatedAccount({
          name: form.name,
          email: form.email,
          password: passwordUsed,
        })
      } else if (modal === 'edit' && selectedTrainer) {
        await api.put(`/gym/trainers/${selectedTrainer._id}`, payload)
      }

      setModal(null)
      setForm(EMPTY_FORM)
      load()
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${modal === 'add' ? 'add' : 'update'} trainer`)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (t) => {
    setActionLoading(t._id)
    try {
      await api.put(`/gym/trainers/${t._id}/toggle-status`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle trainer status')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (t) => {
    if (!window.confirm(`Are you sure you want to delete trainer "${t.name}"?`)) return
    setActionLoading(t._id)
    try {
      await api.delete(`/gym/trainers/${t._id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trainer')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCopyCredentials = () => {
    if (!createdAccount) return
    const text = `Trainer Login Credentials:\nEmail: ${createdAccount.email}\nPassword: ${createdAccount.password}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  const filtered = trainers.filter(
    (t) =>
      t.name?.toLowerCase().includes(search.toLowerCase()) ||
      t.email?.toLowerCase().includes(search.toLowerCase()) ||
      t.phone?.includes(search) ||
      t.specialization?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>🏋️ Trainers ({trainers.length})</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            style={s.search}
            placeholder="Search by name, email, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {canCreate && (
            <button style={s.btn} onClick={handleOpenAdd}>
              + Add Trainer
            </button>
          )}
        </div>
      </div>

      {fetchError && (
        <div
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '12px',
            padding: '14px 18px',
            color: '#f87171',
            fontSize: '14px',
            marginBottom: '20px',
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
          }}
        >
          <span>⚠️ {fetchError}</span>
          <button
            onClick={load}
            style={{
              background: 'rgba(239,68,68,0.2)',
              border: 'none',
              borderRadius: '6px',
              color: '#fff',
              padding: '6px 12px',
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      )}

      <div style={s.card}>
        {loading ? (
          <SkeletonTable rows={5} cols={9} />
        ) : fetchError ? (
          <ErrorState message={fetchError} onRetry={load} />
        ) : trainers.length === 0 ? (
          <EmptyState
            icon="🏋️"
            title="No Trainers Added Yet"
            description="Add trainers to manage workout routines, diet plans, and client training assignments."
            actionLabel={canCreate ? "+ Add Trainer" : null}
            onAction={handleOpenAdd}
          />
        ) : filtered.length === 0 ? (
          <NoSearchResults searchTerm={search} onClear={() => setSearch('')} />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {[
                    'Name',
                    'Email',
                    'Phone',
                    'Gender',
                    'Specialization',
                    'Experience',
                    'Status',
                    'Joined',
                    'Actions',
                  ].map((h) => (
                    <th key={h} style={s.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const isActive = t.status === 'Active' || t.isActive === true
                  return (
                    <tr key={t._id}>
                      <td style={s.td}>
                        <strong style={{ color: '#f1f5f9' }}>{t.name}</strong>
                      </td>
                      <td style={s.td}>{t.email}</td>
                      <td style={s.td}>{t.phone}</td>
                      <td style={s.td}>{t.gender || 'Male'}</td>
                      <td style={s.td}>{t.specialization || '—'}</td>
                      <td style={s.td}>{t.experience !== undefined && t.experience !== null ? `${t.experience} yrs` : '—'}</td>
                      <td style={s.td}>
                        <span style={s.badge(isActive)}>{isActive ? 'Active' : 'Inactive'}</span>
                      </td>
                      <td style={s.td}>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '—'}</td>
                      <td style={s.td}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {canEdit && (
                            <>
                              <button
                                style={s.actionBtn('rgba(14,165,233,0.15)', '#38bdf8')}
                                onClick={() => handleOpenEdit(t)}
                                disabled={actionLoading === t._id}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                style={s.actionBtn(isActive ? 'rgba(234,179,8,0.15)' : 'rgba(34,197,94,0.15)', isActive ? '#facc15' : '#4ade80')}
                                onClick={() => handleToggleStatus(t)}
                                disabled={actionLoading === t._id}
                              >
                                {isActive ? '⚡ Deactivate' : '⚡ Activate'}
                              </button>
                            </>
                          )}
                          {canDelete && (
                            <button
                              style={s.actionBtn('rgba(239,68,68,0.15)', '#f87171')}
                              onClick={() => handleDelete(t)}
                              disabled={actionLoading === t._id}
                            >
                              🗑️ Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Trainer Modal */}
      {modal && (
        <div style={s.modal} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div style={s.modalBox}>
            <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>
              {modal === 'add' ? 'Add New Trainer' : 'Edit Trainer'}
            </h3>
            {error && (
              <div
                style={{
                  background: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.3)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  color: '#f87171',
                  fontSize: '13px',
                  marginBottom: '14px',
                }}
              >
                {error}
              </div>
            )}
            <form onSubmit={handleSave}>
              <div>
                <label style={s.label}>Full Name</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="John Trainer"
                  value={form.name}
                  onChange={(e) => f('name', e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={s.label}>Email</label>
                <input
                  style={s.input}
                  type="email"
                  placeholder="trainer@example.com"
                  value={form.email}
                  onChange={(e) => f('email', e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={s.label}>Phone</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) => f('phone', e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={s.label}>
                  Password {modal === 'edit' && <span style={{ color: '#64748b' }}>(Leave blank to keep unchanged)</span>}
                </label>
                <input
                  style={s.input}
                  type="password"
                  placeholder={modal === 'add' ? 'Secure password' : '••••••••'}
                  value={form.password}
                  onChange={(e) => f('password', e.target.value)}
                  required={modal === 'add'}
                />
              </div>

              <div>
                <label style={s.label}>Gender</label>
                <select
                  style={{ ...s.input }}
                  value={form.gender}
                  onChange={(e) => f('gender', e.target.value)}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label style={s.label}>Specialization</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="e.g. Weight Training, Crossfit"
                  value={form.specialization}
                  onChange={(e) => f('specialization', e.target.value)}
                />
              </div>

              <div>
                <label style={s.label}>Experience (years)</label>
                <input
                  style={s.input}
                  type="number"
                  placeholder="3"
                  min="0"
                  value={form.experience}
                  onChange={(e) => f('experience', e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  style={{ ...s.btn, background: 'rgba(255,255,255,0.08)', flex: 1 }}
                >
                  Cancel
                </button>
                <button type="submit" style={{ ...s.btn, flex: 1 }} disabled={saving}>
                  {saving ? (modal === 'add' ? 'Adding…' : 'Saving…') : modal === 'add' ? 'Add Trainer' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Created Account Credentials Display Modal */}
      {createdAccount && (
        <div style={s.modal} onClick={() => setCreatedAccount(null)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '40px', marginBottom: '8px' }}>🎉</div>
              <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '800' }}>Trainer Created Successfully!</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                Share these login credentials with the trainer.
              </p>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(0,212,170,0.3)',
                borderRadius: '14px',
                padding: '20px',
                marginBottom: '20px',
              }}
            >
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Trainer Name</div>
                <div style={{ fontSize: '15px', color: '#f1f5f9', fontWeight: '600', marginTop: '2px' }}>{createdAccount.name}</div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Email Address</div>
                <div style={{ fontSize: '15px', color: '#0ea5e9', fontWeight: '600', marginTop: '2px' }}>{createdAccount.email}</div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Account Password</div>
                <div
                  style={{
                    fontSize: '16px',
                    color: '#00d4aa',
                    fontWeight: '700',
                    fontFamily: 'monospace',
                    background: 'rgba(0,212,170,0.1)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    marginTop: '4px',
                    display: 'inline-block',
                    letterSpacing: '1px',
                  }}
                >
                  {createdAccount.password}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                onClick={handleCopyCredentials}
                style={{
                  ...s.btn,
                  flex: 1,
                  background: copied ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
                  color: '#fff',
                  justifyContent: 'center',
                }}
              >
                {copied ? '✅ Credentials Copied!' : '📋 Copy Credentials'}
              </button>
              <button
                onClick={() => setCreatedAccount(null)}
                style={{ ...s.btn, background: 'rgba(255,255,255,0.08)', flex: 1, justifyContent: 'center' }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
