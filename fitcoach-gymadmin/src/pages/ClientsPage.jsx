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
  search: {
    padding: '10px 16px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
    color: '#f1f5f9', fontSize: '14px', outline: 'none', width: '280px',
    fontFamily: 'Inter,sans-serif',
  },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: '14px' },
  th: {
    padding: '12px 16px', textAlign: 'left', color: '#64748b',
    fontWeight: '600', fontSize: '12px', textTransform: 'uppercase',
    letterSpacing: '0.05em', borderBottom: '1px solid rgba(255,255,255,0.07)',
  },
  td: { padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', color: '#cbd5e1' },
  card: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px', overflow: 'hidden',
  },
  badge: (ok) => ({
    display: 'inline-block', padding: '3px 10px', borderRadius: '20px',
    fontSize: '12px', fontWeight: '600',
    background: ok ? 'rgba(0,212,170,0.12)' : 'rgba(239,68,68,0.12)',
    color: ok ? '#00d4aa' : '#f87171',
  }),
  modal: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
  },
  modalBox: {
    background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '540px',
    maxHeight: '90vh', overflowY: 'auto',
  },
  input: {
    width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px',
    color: '#f1f5f9', fontSize: '14px', outline: 'none', fontFamily: 'Inter,sans-serif',
    marginBottom: '12px',
  },
  label: { display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '4px', fontWeight: '500' },
}

const EMPTY_ADD = { name:'', email:'', phone:'', password:'', age:'', gender:'Male', height:'', weight:'', goal:'', trainerId:'', membershipDuration:12, totalFees:'', amountPaid:'' }

export default function ClientsPage({ currentPermissions }) {
  const [clients, setClients] = useState([])
  const [trainers, setTrainers] = useState([])
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [search, setSearch] = useState('')
  
  // Modals
  const [addModal, setAddModal] = useState(false)
  const [renewModal, setRenewModal] = useState(null)
  const [paymentModal, setPaymentModal] = useState(null)
  const [historyModal, setHistoryModal] = useState(null)

  const [form, setForm] = useState(EMPTY_ADD)
  const [renewForm, setRenewForm] = useState({ durationMonths: 12, totalFees: '', amountPaid: '', paymentMethod: 'Cash', badge: 'Standard', remarks: '' })
  const [payForm, setPayForm] = useState({ amount: '', paymentMethod: 'Cash', remarks: '' })
  const [membershipHistory, setMembershipHistory] = useState([])
  
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [createdAccount, setCreatedAccount] = useState(null)
  const [copied, setCopied] = useState(false)

  const canCreate = hasPermission(currentPermissions, 'clients.create')
  const canRenew = hasPermission(currentPermissions, 'memberships.renew')
  const canPay = hasPermission(currentPermissions, 'payments.create')
  const canViewHistory = hasPermission(currentPermissions, 'memberships.view')

  const load = async () => {
    setLoading(true)
    setFetchError('')
    try {
      const [resC, resT] = await Promise.all([
        api.get('/gym/clients'),
        api.get('/gym/trainers'),
      ])
      setClients(Array.isArray(resC.data) ? resC.data : resC.data?.clients || [])
      setTrainers(Array.isArray(resT.data) ? resT.data : resT.data?.trainers || [])
    } catch (err) {
      setFetchError(err.userFriendlyMessage || err.response?.data?.message || 'Failed to load client data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = clients.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.phone?.includes(search)
  )

  const handleSaveClient = async (e) => {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      const res = await api.post('/gym/clients', {
        ...form,
        membershipDuration: Number(form.membershipDuration),
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        totalFees: Number(form.totalFees),
        amountPaid: Number(form.amountPaid),
      })

      const passwordUsed = res.data?.temporaryPassword || form.password
      setCreatedAccount({ name: form.name, email: form.email, password: passwordUsed })
      setAddModal(false); setForm(EMPTY_ADD); load()
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to add client')
    } finally { setSaving(false) }
  }

  const handleOpenRenew = (client) => {
    setRenewModal(client)
    setRenewForm({
      durationMonths: client.membershipDuration || 12,
      totalFees: client.totalFees || '',
      amountPaid: '',
      paymentMethod: 'Cash',
      badge: client.membershipBadge || 'Standard',
      remarks: '',
    })
    setError('')
  }

  const handleRenewSubmit = async (e) => {
    e.preventDefault()
    if (!renewModal) return
    setSaving(true); setError('')
    try {
      await api.post(`/memberships/renew/${renewModal._id}`, {
        durationMonths: Number(renewForm.durationMonths),
        totalFees: Number(renewForm.totalFees),
        amountPaid: Number(renewForm.amountPaid),
        paymentMethod: renewForm.paymentMethod,
        badge: renewForm.badge,
        remarks: renewForm.remarks,
      })
      setRenewModal(null)
      load()
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to renew membership')
    } finally { setSaving(false) }
  }

  const handleOpenPayment = (client) => {
    setPaymentModal(client)
    setPayForm({ amount: String(client.balanceDue || ''), paymentMethod: 'Cash', remarks: '' })
    setError('')
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault()
    if (!paymentModal) return
    setSaving(true); setError('')
    try {
      await api.post('/gym/payments', {
        clientId: paymentModal._id,
        amount: Number(payForm.amount),
        paymentMethod: payForm.paymentMethod,
        paymentType: 'Balance',
        remarks: payForm.remarks,
      })
      setPaymentModal(null)
      load()
    } catch(err) {
      setError(err.response?.data?.message || 'Failed to record payment')
    } finally { setSaving(false) }
  }

  const handleOpenHistory = async (client) => {
    setHistoryModal(client)
    setMembershipHistory([])
    try {
      const res = await api.get(`/memberships/history/${client._id}`)
      setMembershipHistory(res.data || [])
    } catch {
      setMembershipHistory([])
    }
  }

  const handleCopyCredentials = () => {
    if (!createdAccount) return
    navigator.clipboard.writeText(`Client Credentials:\nEmail: ${createdAccount.email}\nPassword: ${createdAccount.password}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  return (
    <div style={s.page}>
      <div style={s.header}>
        <h2 style={s.title}>👥 Clients ({clients.length})</h2>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <input style={s.search} placeholder="Search by name, email, phone…" value={search} onChange={e => setSearch(e.target.value)} />
          {canCreate && <button style={s.btn} onClick={() => setAddModal(true)}>+ Add Client</button>}
        </div>
      </div>

      <div style={s.card}>
        {loading ? (
          <SkeletonTable rows={6} cols={8} />
        ) : fetchError ? (
          <ErrorState message={fetchError} onRetry={load} />
        ) : clients.length === 0 ? (
          <EmptyState
            icon="👥"
            title="No Clients Registered Yet"
            description="Start registering client memberships to track fitness progress, attendance, and fee payments."
            actionLabel={canCreate ? "+ Add Client" : null}
            onAction={() => setAddModal(true)}
          />
        ) : filtered.length === 0 ? (
          <NoSearchResults searchTerm={search} onClear={() => setSearch('')} />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={s.table}>
              <thead>
                <tr>
                  {['Name','Email','Phone','Trainer','Duration','Balance','Status','Actions'].map(h => (
                    <th key={h} style={s.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(cl => (
                  <tr key={cl._id}>
                    <td style={s.td}><strong style={{ color:'#f1f5f9' }}>{cl.name}</strong></td>
                    <td style={s.td}>{cl.email}</td>
                    <td style={s.td}>{cl.phone}</td>
                    <td style={s.td}>{cl.trainer?.name || '—'}</td>
                    <td style={s.td}>{cl.membershipDuration}mo</td>
                    <td style={s.td}>
                      <strong style={{ color: cl.balanceDue > 0 ? '#f87171' : '#00d4aa' }}>
                        ₹{(cl.balanceDue || 0).toLocaleString()}
                      </strong>
                    </td>
                    <td style={s.td}><span style={s.badge(cl.membershipStatus==='Active')}>{cl.membershipStatus || 'Unknown'}</span></td>
                    <td style={s.td}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {canRenew && (
                          <button style={s.actionBtn('rgba(0,212,170,0.15)', '#00d4aa')} onClick={() => handleOpenRenew(cl)}>
                            🔄 Renew
                          </button>
                        )}
                        {canPay && (
                          <button style={s.actionBtn('rgba(14,165,233,0.15)', '#38bdf8')} onClick={() => handleOpenPayment(cl)}>
                            💳 Pay Fee
                          </button>
                        )}
                        {canViewHistory && (
                          <button style={s.actionBtn('rgba(168,85,247,0.15)', '#c084fc')} onClick={() => handleOpenHistory(cl)}>
                            📜 History
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Client Modal */}
      {addModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setAddModal(false)}>
          <div style={s.modalBox}>
            <h3 style={{ color:'#f1f5f9', fontSize:'20px', fontWeight:'700', marginBottom:'20px' }}>Add New Client</h3>
            {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'10px', padding:'10px 14px', color:'#f87171', fontSize:'13px', marginBottom:'14px' }}>{error}</div>}
            <form onSubmit={handleSaveClient}>
              {[['name','Full Name','text','John Doe'],['email','Email','email','john@example.com'],['phone','Phone','text','9876543210'],['password','Password','password',''],['age','Age','number','25'],['height','Height (cm)','number','175'],['weight','Weight (kg)','number','70'],['totalFees','Total Fees (₹)','number','12000'],['amountPaid','Amount Paid (₹)','number','12000']].map(([k,l,t,p]) => (
                <div key={k}>
                  <label style={s.label}>{l}</label>
                  <input style={s.input} type={t} placeholder={p} value={form[k]} onChange={e => f(k, e.target.value)} required={k!=='height'&&k!=='weight'} />
                </div>
              ))}
              <label style={s.label}>Gender</label>
              <select style={{ ...s.input }} value={form.gender} onChange={e => f('gender', e.target.value)}>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
              <label style={s.label}>Goal</label>
              <input style={s.input} placeholder="e.g. Weight Loss, Muscle Gain" value={form.goal} onChange={e => f('goal', e.target.value)} />
              <label style={s.label}>Assign Trainer</label>
              <select style={{ ...s.input }} value={form.trainerId} onChange={e => f('trainerId', e.target.value)} required>
                <option value="">— Select Trainer —</option>
                {trainers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              <label style={s.label}>Membership Duration (months)</label>
              <input style={s.input} type="number" min="1" value={form.membershipDuration} onChange={e => f('membershipDuration', e.target.value)} />
              <div style={{ display:'flex', gap:'12px', marginTop:'8px' }}>
                <button type="button" onClick={() => setAddModal(false)} style={{ ...s.btn, background:'rgba(255,255,255,0.08)', flex:1 }}>Cancel</button>
                <button type="submit" style={{ ...s.btn, flex:1 }} disabled={saving}>{saving ? 'Adding…' : 'Add Client'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Renew Membership Modal */}
      {renewModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setRenewModal(null)}>
          <div style={s.modalBox}>
            <h3 style={{ color:'#f1f5f9', fontSize:'20px', fontWeight:'700', marginBottom:'6px' }}>
              Renew Membership
            </h3>
            <p style={{ color:'#94a3b8', fontSize:'13px', marginBottom:'18px' }}>Client: {renewModal.name}</p>
            {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'10px', padding:'10px 14px', color:'#f87171', fontSize:'13px', marginBottom:'14px' }}>{error}</div>}
            <form onSubmit={handleRenewSubmit}>
              <label style={s.label}>Duration (Months)</label>
              <select style={s.input} value={renewForm.durationMonths} onChange={e => setRenewForm(p => ({ ...p, durationMonths: e.target.value }))}>
                <option value="1">1 Month</option>
                <option value="3">3 Months</option>
                <option value="6">6 Months</option>
                <option value="12">12 Months</option>
              </select>

              <label style={s.label}>Total Fees (₹)</label>
              <input style={s.input} type="number" placeholder="12000" value={renewForm.totalFees} onChange={e => setRenewForm(p => ({ ...p, totalFees: e.target.value }))} required />

              <label style={s.label}>Amount Paid Now (₹)</label>
              <input style={s.input} type="number" placeholder="5000" value={renewForm.amountPaid} onChange={e => setRenewForm(p => ({ ...p, amountPaid: e.target.value }))} required />

              <label style={s.label}>Payment Method</label>
              <select style={s.input} value={renewForm.paymentMethod} onChange={e => setRenewForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Bank">Bank Transfer</option>
              </select>

              <label style={s.label}>Membership Plan / Badge</label>
              <select style={s.input} value={renewForm.badge} onChange={e => setRenewForm(p => ({ ...p, badge: e.target.value }))}>
                <option value="Standard">Standard</option>
                <option value="VIP">VIP</option>
                <option value="Gold">Gold</option>
              </select>

              <label style={s.label}>Remarks (Optional)</label>
              <input style={s.input} type="text" placeholder="e.g. Annual renewal discount" value={renewForm.remarks} onChange={e => setRenewForm(p => ({ ...p, remarks: e.target.value }))} />

              <div style={{ display:'flex', gap:'12px', marginTop:'16px' }}>
                <button type="button" onClick={() => setRenewModal(null)} style={{ ...s.btn, background:'rgba(255,255,255,0.08)', flex:1 }}>Cancel</button>
                <button type="submit" style={{ ...s.btn, flex:1 }} disabled={saving}>{saving ? 'Renewing…' : 'Renew Membership'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Fee Payment / Update Balance Modal */}
      {paymentModal && (
        <div style={s.modal} onClick={e => e.target === e.currentTarget && setPaymentModal(null)}>
          <div style={s.modalBox}>
            <h3 style={{ color:'#f1f5f9', fontSize:'20px', fontWeight:'700', marginBottom:'6px' }}>
              Record Fee Payment
            </h3>
            <p style={{ color:'#94a3b8', fontSize:'13px', marginBottom:'18px' }}>
              Client: {paymentModal.name} (Current Balance Due: ₹{(paymentModal.balanceDue || 0).toLocaleString()})
            </p>
            {error && <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:'10px', padding:'10px 14px', color:'#f87171', fontSize:'13px', marginBottom:'14px' }}>{error}</div>}
            <form onSubmit={handlePaymentSubmit}>
              <label style={s.label}>Payment Amount (₹)</label>
              <input style={s.input} type="number" min="1" placeholder="Amount to collect" value={payForm.amount} onChange={e => setPayForm(p => ({ ...p, amount: e.target.value }))} required />

              <label style={s.label}>Payment Method</label>
              <select style={s.input} value={payForm.paymentMethod} onChange={e => setPayForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Bank">Bank Transfer</option>
              </select>

              <label style={s.label}>Remarks (Optional)</label>
              <input style={s.input} type="text" placeholder="e.g. Balance payment" value={payForm.remarks} onChange={e => setPayForm(p => ({ ...p, remarks: e.target.value }))} />

              <div style={{ display:'flex', gap:'12px', marginTop:'16px' }}>
                <button type="button" onClick={() => setPaymentModal(null)} style={{ ...s.btn, background:'rgba(255,255,255,0.08)', flex:1 }}>Cancel</button>
                <button type="submit" style={{ ...s.btn, flex:1 }} disabled={saving}>{saving ? 'Recording…' : 'Record Payment'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Membership History Modal */}
      {historyModal && (
        <div style={s.modal} onClick={() => setHistoryModal(null)}>
          <div style={s.modalBox}>
            <h3 style={{ color:'#f1f5f9', fontSize:'20px', fontWeight:'700', marginBottom:'6px' }}>
              Membership History
            </h3>
            <p style={{ color:'#94a3b8', fontSize:'13px', marginBottom:'20px' }}>Client: {historyModal.name}</p>

            <div style={{ maxHeight:'350px', overflowY:'auto' }}>
              {membershipHistory.length === 0 ? (
                <div style={{ color:'#64748b', textAlign:'center', padding:'24px' }}>No past membership history records found.</div>
              ) : (
                membershipHistory.map(m => (
                  <div key={m._id} style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px', padding:'16px', marginBottom:'12px' }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'8px' }}>
                      <strong style={{ color:'#00d4aa' }}>{m.badge || 'Standard'} ({m.durationMonths} months)</strong>
                      <span style={s.badge(m.status === 'Active')}>{m.status}</span>
                    </div>
                    <div style={{ fontSize:'13px', color:'#cbd5e1' }}>
                      Fees: ₹{(m.totalFees || 0).toLocaleString()} | Paid: ₹{(m.amountPaid || 0).toLocaleString()} | Due: ₹{(m.balanceDue || 0).toLocaleString()}
                    </div>
                    <div style={{ fontSize:'12px', color:'#64748b', marginTop:'4px' }}>
                      Duration: {m.startDate ? new Date(m.startDate).toLocaleDateString() : '—'} to {m.endDate ? new Date(m.endDate).toLocaleDateString() : '—'}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ display:'flex', marginTop:'20px' }}>
              <button onClick={() => setHistoryModal(null)} style={{ ...s.btn, width:'100%', justifyContent:'center' }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Created Account Credentials Display Modal */}
      {createdAccount && (
        <div style={s.modal} onClick={() => setCreatedAccount(null)}>
          <div style={s.modalBox} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <div style={{ fontSize: '40px', marginBottom: '8px' }}>🎉</div>
              <h3 style={{ color: '#f1f5f9', fontSize: '20px', fontWeight: '800' }}>Client Created Successfully!</h3>
              <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>
                Share these login credentials with the client.
              </p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: '14px', padding: '20px', marginBottom: '20px' }}>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', fontWeight: '700' }}>Client Name</div>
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
