import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { ALL_PERMISSIONS_MODULES, ROLE_PRESETS, hasPermission } from '../utils/permissions'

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
  permBadge: { display: 'inline-block', padding: '2px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: '600', background: 'rgba(14,165,233,0.12)', color: '#38bdf8', marginRight: '4px', marginBottom: '4px' },
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalBox: { background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' },
  input: { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none', fontFamily: 'Inter,sans-serif', marginBottom: '12px' },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px', fontWeight: '500' },
}

const EMPTY_FORM = {
  name: '', email: '', phone: '', password: '', role: 'Manager',
  permissions: { ...ROLE_PRESETS.Manager }
}

export default function StaffPage({ currentPermissions }) {
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  
  const [modal, setModal] = useState(null)
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [actionLoading, setActionLoading] = useState(null)
  
  const [createdAccount, setCreatedAccount] = useState(null)
  const [copied, setCopied] = useState(false)

  const canManage = hasPermission(currentPermissions, 'staff.manage')

  const load = async () => {
    setLoading(true)
    try {
      const r = await api.get('/gym/staff')
      setStaffList(Array.isArray(r.data) ? r.data : [])
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleOpenAdd = () => {
    setSelectedStaff(null)
    setForm(EMPTY_FORM)
    setError('')
    setModal('add')
  }

  const handleOpenEdit = (st) => {
    setSelectedStaff(st)
    setForm({
      name: st.name || '',
      email: st.email || '',
      phone: st.phone || '',
      password: '',
      role: st.role || 'Custom',
      permissions: { ...(ROLE_PRESETS[st.role || 'Custom'] || {}), ...(st.permissions || {}) },
    })
    setError('')
    setModal('edit')
  }

  const handleRoleChange = (role) => {
    setForm((p) => ({
      ...p,
      role,
      permissions: { ...(ROLE_PRESETS[role] || p.permissions) },
    }))
  }

  const handlePermChange = (key, val) => {
    setForm((p) => ({
      ...p,
      role: 'Custom',
      permissions: { ...p.permissions, [key]: val },
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      if (modal === 'add') {
        const res = await api.post('/gym/staff', form)
        const pwd = res.data?.temporaryPassword || form.password
        setCreatedAccount({ name: form.name, email: form.email, password: pwd, role: form.role })
      } else if (modal === 'edit' && selectedStaff) {
        await api.put(`/gym/staff/${selectedStaff._id}`, form)
      }

      setModal(null)
      setForm(EMPTY_FORM)
      load()
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${modal === 'add' ? 'add' : 'update'} staff member`)
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (st) => {
    setActionLoading(st._id)
    try {
      await api.put(`/gym/staff/${st._id}/toggle-status`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (st) => {
    if (!window.confirm(`Are you sure you want to delete staff member "${st.name}"?`)) return
    setActionLoading(st._id)
    try {
      await api.delete(`/gym/staff/${st._id}`)
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete staff member')
    } finally {
      setActionLoading(null)
    }
  }

  const handleCopyCredentials = () => {
    if (!createdAccount) return
    const text = `Staff Login Credentials:\nRole: ${createdAccount.role}\nEmail: ${createdAccount.email}\nPassword: ${createdAccount.password}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const filtered = staffList.filter(
    (st) =>
      st.name?.toLowerCase().includes(search.toLowerCase()) ||
      st.email?.toLowerCase().includes(search.toLowerCase()) ||
      st.role?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>🔑 Staff & Role Permissions ({staffList.length})</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            style={s.search}
            placeholder="Search by name, email, role…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {canManage && (
            <button style={s.btn} onClick={handleOpenAdd}>
              + Add Staff Member
            </button>
          )}
        </div>
      </div>

      <div style={s.card}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading staff members…</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {['Name', 'Email', 'Phone', 'Role', 'Assigned Permissions', 'Status', 'Joined', 'Actions'].map((h) => (
                    <th key={h} style={s.th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ ...s.td, textAlign: 'center', color: '#475569', padding: '32px' }}>
                      {search ? 'No staff match your search' : 'No staff members found'}
                    </td>
                  </tr>
                ) : (
                  filtered.map((st) => {
                    const isActive = st.status === 'Active' || st.isActive === true
                    const perms = st.permissions || {}
                    const activeCount = Object.keys(perms).filter((k) => perms[k] === true).length

                    return (
                      <tr key={st._id}>
                        <td style={s.td}>
                          <strong style={{ color: '#f1f5f9' }}>{st.name}</strong>
                          {st.isPrimaryOwner && (
                            <span style={{ fontSize: '10px', background: 'rgba(234,179,8,0.2)', color: '#facc15', padding: '2px 6px', borderRadius: '4px', marginLeft: '6px' }}>
                              Primary Owner
                            </span>
                          )}
                        </td>
                        <td style={s.td}>{st.email}</td>
                        <td style={s.td}>{st.phone}</td>
                        <td style={s.td}>
                          <span style={{ fontWeight: '600', color: '#0ea5e9' }}>{st.role || 'Custom'}</span>
                        </td>
                        <td style={{ ...s.td, maxWidth: '300px' }}>
                          <span style={{ fontSize: '12px', color: '#00d4aa', fontWeight: '600' }}>
                            {st.isPrimaryOwner ? 'All Permissions (Owner)' : `${activeCount} Authorized Permissions`}
                          </span>
                        </td>
                        <td style={s.td}>
                          <span style={s.badge(isActive)}>{isActive ? 'Active' : 'Inactive'}</span>
                        </td>
                        <td style={s.td}>{st.createdAt ? new Date(st.createdAt).toLocaleDateString() : '—'}</td>
                        <td style={s.td}>
                          {canManage && (
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                              <button
                                style={s.actionBtn('rgba(14,165,233,0.15)', '#38bdf8')}
                                onClick={() => handleOpenEdit(st)}
                                disabled={actionLoading === st._id}
                              >
                                ✏️ Manage Permissions
                              </button>
                              {!st.isPrimaryOwner && (
                                <>
                                  <button
                                    style={s.actionBtn(isActive ? 'rgba(234,179,8,0.15)' : 'rgba(34,197,94,0.15)', isActive ? '#facc15' : '#4ade80')}
                                    onClick={() => handleToggleStatus(st)}
                                    disabled={actionLoading === st._id}
                                  >
                                    {isActive ? '⚡ Deactivate' : '⚡ Activate'}
                                  </button>
                                  <button
                                    style={s.actionBtn('rgba(239,68,68,0.15)', '#f87171')}
                                    onClick={() => handleDelete(st)}
                                    disabled={actionLoading === st._id}
                                  >
                                    🗑️ Delete
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Staff Modal */}
      {modal && (
        <div style={s.modal} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div style={s.modalBox}>
            <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>
              {modal === 'add' ? 'Add Staff Member & Assign Role' : 'Manage Role & Permissions'}
            </h3>
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#f87171', fontSize: '13px', marginBottom: '14px' }}>
                {error}
              </div>
            )}
            <form onSubmit={handleSave}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={s.label}>Full Name</label>
                  <input
                    style={s.input}
                    type="text"
                    placeholder="Staff Name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label style={s.label}>Email Address</label>
                  <input
                    style={s.input}
                    type="email"
                    placeholder="staff@gym.com"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={s.label}>Phone</label>
                  <input
                    style={s.input}
                    type="text"
                    placeholder="9876543210"
                    value={form.phone}
                    onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                    required
                  />
                </div>

                <div>
                  <label style={s.label}>
                    Password {modal === 'edit' && <span style={{ color: '#64748b' }}>(Leave blank to keep)</span>}
                  </label>
                  <input
                    style={s.input}
                    type="password"
                    placeholder={modal === 'add' ? 'Secure password' : '••••••••'}
                    value={form.password}
                    onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                    required={modal === 'add'}
                  />
                </div>
              </div>

              <div>
                <label style={s.label}>Assign Role Preset</label>
                <select
                  style={s.input}
                  value={form.role}
                  onChange={(e) => handleRoleChange(e.target.value)}
                >
                  <option value="Manager">Manager (Full operational access)</option>
                  <option value="Receptionist">Receptionist (Clients & Renewals)</option>
                  <option value="Accountant">Accountant (Payments & Clients view)</option>
                  <option value="Owner">Owner (All permissions)</option>
                  <option value="Custom">Custom Permissions Configuration</option>
                </select>
              </div>

              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '18px', marginBottom: '16px' }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#00d4aa', marginBottom: '14px' }}>
                  ⚙️ Granular Permission Matrix (Grouped by Module)
                </div>

                {ALL_PERMISSIONS_MODULES.map((modGroup) => (
                  <div key={modGroup.module} style={{ marginBottom: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: '#f1f5f9', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px', marginBottom: '8px' }}>
                      {modGroup.icon} {modGroup.module}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      {modGroup.permissions.map((pItem) => {
                        const checked = !!form.permissions[pItem.key]
                        return (
                          <label
                            key={pItem.key}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: '8px',
                              padding: '8px 10px',
                              background: checked ? 'rgba(0,212,170,0.06)' : 'rgba(255,255,255,0.02)',
                              border: checked ? '1px solid rgba(0,212,170,0.2)' : '1px solid rgba(255,255,255,0.05)',
                              borderRadius: '8px',
                              cursor: 'pointer',
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => handlePermChange(pItem.key, e.target.checked)}
                              style={{ marginTop: '2px', accentColor: '#00d4aa' }}
                            />
                            <div>
                              <div style={{ fontSize: '12px', fontWeight: '600', color: checked ? '#f1f5f9' : '#94a3b8' }}>
                                {pItem.label}
                              </div>
                              <div style={{ fontSize: '10px', color: '#64748b' }}>{pItem.desc}</div>
                            </div>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ))}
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
                  {saving ? 'Saving…' : modal === 'add' ? 'Add Staff Member' : 'Save Permissions'}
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
              <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '800' }}>Staff Account Created!</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                Share these login credentials with the staff member.
              </p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: '14px', padding: '20px', marginBottom: '20px' }}>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Role</div>
                <div style={{ fontSize: '15px', color: '#0ea5e9', fontWeight: '600', marginTop: '2px' }}>{createdAccount.role}</div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Staff Name</div>
                <div style={{ fontSize: '15px', color: '#f1f5f9', fontWeight: '600', marginTop: '2px' }}>{createdAccount.name}</div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Email Address</div>
                <div style={{ fontSize: '15px', color: '#0ea5e9', fontWeight: '600', marginTop: '2px' }}>{createdAccount.email}</div>
              </div>

              <div>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Account Password</div>
                <div style={{ fontSize: '16px', color: '#00d4aa', fontWeight: '700', fontFamily: 'monospace', background: 'rgba(0,212,170,0.1)', padding: '8px 12px', borderRadius: '8px', marginTop: '4px', display: 'inline-block', letterSpacing: '1px' }}>
                  {createdAccount.password}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={handleCopyCredentials} style={{ ...s.btn, flex: 1, background: copied ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#00d4aa,#0ea5e9)', color: '#fff', justifyContent: 'center' }}>
                {copied ? '✅ Credentials Copied!' : '📋 Copy Credentials'}
              </button>
              <button onClick={() => setCreatedAccount(null)} style={{ ...s.btn, background: 'rgba(255,255,255,0.08)', flex: 1, justifyContent: 'center' }}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
