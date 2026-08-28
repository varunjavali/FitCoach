import React, { useEffect, useState } from 'react'
import api from '../api/axios'
import { hasPermission } from '../utils/permissions'
import { SkeletonCards, SkeletonTable } from '../components/common/SkeletonLoader'
import EmptyState from '../components/common/EmptyState'
import ErrorState from '../components/common/ErrorState'

const s = {
  page: { padding: '24px', maxWidth: '1400px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  title: { fontSize: '24px', fontWeight: '800', color: '#f1f5f9' },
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
  modal: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modalBox: { background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '480px' },
  input: { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', color: '#f1f5f9', fontSize: '14px', outline: 'none', fontFamily: 'Inter,sans-serif', marginBottom: '12px' },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px', fontWeight: '500' },
}

export default function PaymentsPage({ currentPermissions }) {
  const [payments, setPayments] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [modal, setModal] = useState(false)
  
  const [form, setForm] = useState({ clientId: '', amount: '', paymentMethod: 'Cash', paymentType: 'Balance', remarks: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const canCreate = hasPermission(currentPermissions, 'payments.create')
  const canDelete = hasPermission(currentPermissions, 'payments.delete')

  const loadData = async () => {
    setLoading(true)
    setFetchError('')
    try {
      const [resP, resC] = await Promise.all([
        api.get('/gym/payments'),
        api.get('/gym/clients'),
      ])
      setPayments(Array.isArray(resP.data) ? resP.data : resP.data?.payments || [])
      setClients(Array.isArray(resC.data) ? resC.data : resC.data?.clients || [])
    } catch (err) {
      setFetchError(err.userFriendlyMessage || err.response?.data?.message || 'Failed to load payments data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleSavePayment = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await api.post('/gym/payments', {
        ...form,
        amount: Number(form.amount),
      })
      setModal(false)
      setForm({ clientId: '', amount: '', paymentMethod: 'Cash', paymentType: 'Balance', remarks: '' })
      loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment')
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePayment = async (id) => {
    if (!window.confirm('Are you sure you want to delete this payment record? This will adjust client balance.')) return
    try {
      await api.delete(`/gym/payments/${id}`)
      loadData()
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete payment')
    }
  }

  const totalRevenue = payments.reduce((sum, p) => sum + (p.amount || 0), 0)

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>💳 Payments & Revenue</h2>
        {canCreate && (
          <button style={s.btn} onClick={() => setModal(true)}>
            + Record Payment
          </button>
        )}
      </div>

      {loading ? (
        <>
          <SkeletonCards count={3} />
          <div style={s.card}>
            <SkeletonTable rows={5} cols={8} />
          </div>
        </>
      ) : fetchError ? (
        <ErrorState message={fetchError} onRetry={loadData} />
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Payments', value: payments.length, color: '#0ea5e9' },
              { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, color: '#00d4aa' },
              {
                label: 'This Month',
                value: `₹${payments
                  .filter((p) => new Date(p.createdAt) > new Date(Date.now() - 30 * 24 * 3600 * 1000))
                  .reduce((sum, p) => sum + (p.amount || 0), 0)
                  .toLocaleString()}`,
                color: '#a855f7',
              },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>{label}</div>
                <div style={{ fontSize: '28px', fontWeight: '800', color }}>{value}</div>
              </div>
            ))}
          </div>

          <div style={s.card}>
            {payments.length === 0 ? (
              <EmptyState
                icon="💳"
                title="No Payments Recorded Yet"
                description="Record fee collections and client payments to track gym revenue."
                actionLabel={canCreate ? "+ Record Payment" : null}
                onAction={() => setModal(true)}
              />
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      {['Receipt', 'Client', 'Trainer', 'Amount', 'Type', 'Method', 'Date', 'Actions'].map((h) => (
                        <th key={h} style={s.th}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => (
                      <tr key={p._id}>
                        <td style={s.td}>
                          <code style={{ color: '#00d4aa', fontSize: '12px' }}>{p.receiptNo || p._id?.slice(-8)}</code>
                        </td>
                        <td style={s.td}>
                          <strong style={{ color: '#f1f5f9' }}>{p.client?.name || '—'}</strong>
                        </td>
                        <td style={s.td}>{p.trainer?.name || 'Gym Admin'}</td>
                        <td style={s.td}>
                          <strong style={{ color: '#00d4aa' }}>₹{(p.amount || 0).toLocaleString()}</strong>
                        </td>
                        <td style={s.td}>{p.paymentType || 'Membership'}</td>
                        <td style={s.td}>{p.paymentMethod || 'Cash'}</td>
                        <td style={s.td}>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : '—'}</td>
                        <td style={s.td}>
                          {canDelete && (
                            <button
                              style={s.actionBtn('rgba(239,68,68,0.15)', '#f87171')}
                              onClick={() => handleDeletePayment(p._id)}
                            >
                              🗑️ Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {modal && (
        <div style={s.modal} onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div style={s.modalBox}>
            <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '700', marginBottom: '20px' }}>
              Record Client Payment
            </h3>
            {error && (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '10px 14px', color: '#f87171', fontSize: '13px', marginBottom: '14px' }}>
                {error}
              </div>
            )}
            <form onSubmit={handleSavePayment}>
              <div>
                <label style={s.label}>Select Client</label>
                <select
                  style={s.input}
                  value={form.clientId}
                  onChange={(e) => setForm((p) => ({ ...p, clientId: e.target.value }))}
                  required
                >
                  <option value="">— Select Client —</option>
                  {clients.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} (Due: ₹{c.balanceDue || 0})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={s.label}>Amount Paid (₹)</label>
                <input
                  style={s.input}
                  type="number"
                  placeholder="5000"
                  min="1"
                  value={form.amount}
                  onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))}
                  required
                />
              </div>

              <div>
                <label style={s.label}>Payment Method</label>
                <select
                  style={s.input}
                  value={form.paymentMethod}
                  onChange={(e) => setForm((p) => ({ ...p, paymentMethod: e.target.value }))}
                >
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Bank">Bank Transfer</option>
                </select>
              </div>

              <div>
                <label style={s.label}>Payment Type</label>
                <select
                  style={s.input}
                  value={form.paymentType}
                  onChange={(e) => setForm((p) => ({ ...p, paymentType: e.target.value }))}
                >
                  <option value="Balance">Balance Payment</option>
                  <option value="Membership">Membership Fee</option>
                  <option value="Renewal">Renewal Fee</option>
                </select>
              </div>

              <div>
                <label style={s.label}>Remarks (Optional)</label>
                <input
                  style={s.input}
                  type="text"
                  placeholder="e.g. Monthly installment"
                  value={form.remarks}
                  onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button
                  type="button"
                  onClick={() => setModal(false)}
                  style={{ ...s.btn, background: 'rgba(255,255,255,0.08)', flex: 1 }}
                >
                  Cancel
                </button>
                <button type="submit" style={{ ...s.btn, flex: 1 }} disabled={saving}>
                  {saving ? 'Recording…' : 'Record Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
