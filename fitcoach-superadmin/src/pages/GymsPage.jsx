import React, { useState, useEffect } from 'react'
import api from '../api/axios'

export default function GymsPage({ onSelectGym }) {
  const [gyms, setGyms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [step, setStep] = useState(1) // 1: Gym Info, 2: Admin Info, 3: Subscription
  const [formData, setFormData] = useState({
    gym: {
      name: '',
      email: '',
      phone: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
      },
    },
    admin: {
      name: '',
      email: '',
      phone: '',
    },
    subscription: {
      plan: 'Basic',
      status: 'Trial',
      trialDays: 14,
      startDate: new Date().toISOString().split('T')[0],
    },
  })
  const [onboarding, setOnboarding] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [showCredentials, setShowCredentials] = useState(false)
  const [credentials, setCredentials] = useState(null)
  const [credentialsCopied, setCredentialsCopied] = useState(false)

  useEffect(() => {
    fetchGyms()
  }, [search])

  const fetchGyms = async () => {
    try {
      const res = await api.get('/super-admin/gyms', { params: { search, limit: 50 } })
      setGyms(res.data.gyms || [])
    } catch (err) {
      console.error('Failed to load gyms')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    const keys = name.split('.')
    setFormData(prev => {
      const updated = { ...prev }
      let current = updated
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {}
        current = current[keys[i]]
      }
      current[keys[keys.length - 1]] = value
      return updated
    })
  }

  const validateStep = () => {
    if (step === 1) {
      if (!formData.gym.name?.trim()) return 'Gym name is required'
      if (!formData.gym.email?.trim()) return 'Gym email is required'
      if (!formData.gym.phone?.trim()) return 'Gym phone is required'
      return null
    }
    if (step === 2) {
      if (!formData.admin.name?.trim()) return 'Admin name is required'
      if (!formData.admin.email?.trim()) return 'Admin email is required'
      if (!formData.admin.phone?.trim()) return 'Admin phone is required'
      return null
    }
    return null
  }

  const handleNext = () => {
    const error = validateStep()
    if (error) {
      setMessage({ type: 'error', text: `❌ ${error}` })
      return
    }
    setMessage({ type: '', text: '' })
    setStep(step + 1)
  }

  const handleBack = () => {
    setMessage({ type: '', text: '' })
    setStep(step - 1)
  }

  const handleOnboardGym = async (e) => {
    e.preventDefault()
    setOnboarding(true)

    try {
      const res = await api.post('/super-admin/gyms/onboard', {
        gym: formData.gym,
        admin: formData.admin,
        subscription: formData.subscription,
      })

      // Show credentials
      setCredentials(res.data.credentials)
      setShowCredentials(true)

      setMessage({
        type: 'success',
        text: `✅ Gym "${res.data.gym.name}" onboarded successfully!`,
      })

      // Reset form but keep modal open to show credentials
      setTimeout(() => {
        setFormData({
          gym: {
            name: '',
            email: '',
            phone: '',
            address: {
              street: '',
              city: '',
              state: '',
              zipCode: '',
              country: '',
            },
          },
          admin: {
            name: '',
            email: '',
            phone: '',
          },
          subscription: {
            plan: 'Basic',
            status: 'Trial',
            trialDays: 14,
            startDate: new Date().toISOString().split('T')[0],
          },
        })
        setStep(1)
        fetchGyms()
      }, 1500)
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to onboard gym'
      const details = err.response?.data?.errors
      let fullMessage = errorMsg

      if (details) {
        fullMessage += ': ' + Object.values(details).join(', ')
      }

      setMessage({ type: 'error', text: `❌ ${fullMessage}` })
    } finally {
      setOnboarding(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCredentialsCopied(true)
    setTimeout(() => setCredentialsCopied(false), 2000)
  }

  const closeModal = () => {
    setShowAddModal(false)
    setShowCredentials(false)
    setCredentials(null)
    setMessage({ type: '', text: '' })
    setStep(1)
    setCredentialsCopied(false)
  }

  return (
    <div style={{ padding: '40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ color: '#f1f5f9', margin: 0 }}>Gym Management</h1>
        <button
          onClick={() => setShowAddModal(true)}
          style={{
            padding: '10px 20px',
            background: 'linear-gradient(135deg, #00d4aa, #0ea5e9)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            fontWeight: '600',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        >
          ➕ Add Gym
        </button>
      </div>

      {message.text && (
        <div
          style={{
            padding: '12px 16px',
            background: message.type === 'success' ? 'rgba(0, 212, 170, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${message.type === 'success' ? '#00d4aa' : '#ef4444'}`,
            borderRadius: '8px',
            color: message.type === 'success' ? '#00d4aa' : '#ef4444',
            marginBottom: '16px',
          }}
        >
          {message.text}
        </div>
      )}

      <input
        type="text"
        placeholder="Search gyms..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: '100%',
          maxWidth: '400px',
          padding: '12px 16px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '8px',
          color: '#f1f5f9',
          marginBottom: '24px',
        }}
      />

      {loading ? (
        <div style={{ color: '#00d4aa' }}>Loading gyms...</div>
      ) : gyms.length === 0 ? (
        <div style={{ color: '#94a3b8' }}>No gyms found. Click "Add Gym" to create one!</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {gyms.map((gym) => (
            <div
              key={gym._id}
              onClick={() => onSelectGym(gym._id)}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#00d4aa')}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
            >
              <div style={{ color: '#f1f5f9', fontWeight: '600', marginBottom: '8px' }}>{gym.name}</div>
              <div style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{gym.email}</div>
              <div style={{ display: 'flex', gap: '8px', fontSize: '12px' }}>
                <span style={{ color: gym.isActive ? '#10b981' : '#ef4444' }}>
                  {gym.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
                <span style={{ color: '#64748b' }}>{gym.subscriptionPlan || 'Basic'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Gym Modal */}
      {showAddModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #0f1117 0%, #1a1d2e 100%)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px',
              padding: '32px',
              maxWidth: '600px',
              width: '90%',
              maxHeight: '90vh',
              overflowY: 'auto',
            }}
          >
            {/* Credentials Display */}
            {showCredentials && credentials ? (
              <div>
                <h2 style={{ color: '#f1f5f9', marginTop: 0, marginBottom: '24px' }}>🎉 Gym Onboarded Successfully!</h2>

                <div
                  style={{
                    background: 'rgba(0, 212, 170, 0.1)',
                    border: '1px solid #00d4aa',
                    borderRadius: '12px',
                    padding: '16px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ color: '#00d4aa', fontWeight: '600', marginBottom: '12px' }}>📋 Admin Login Credentials</div>
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ color: '#cbd5e1', fontSize: '12px', marginBottom: '4px' }}>Email</div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        background: 'rgba(255,255,255,0.05)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                      }}
                    >
                      <span style={{ color: '#f1f5f9', flex: 1 }}>{credentials.email}</span>
                      <button
                        onClick={() => copyToClipboard(credentials.email)}
                        style={{
                          background: 'rgba(0, 212, 170, 0.2)',
                          border: '1px solid rgba(0, 212, 170, 0.5)',
                          color: '#00d4aa',
                          cursor: 'pointer',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          fontSize: '12px',
                          fontWeight: '500',
                        }}
                      >
                        {credentialsCopied ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ color: '#cbd5e1', fontSize: '12px', marginBottom: '4px' }}>Temporary Password</div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '8px',
                        background: 'rgba(255,255,255,0.05)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                      }}
                    >
                      <span style={{ color: '#f1f5f9', flex: 1 }}>{credentials.tempPassword}</span>
                      <button
                        onClick={() => copyToClipboard(credentials.tempPassword)}
                        style={{
                          background: 'rgba(0, 212, 170, 0.2)',
                          border: '1px solid rgba(0, 212, 170, 0.5)',
                          color: '#00d4aa',
                          cursor: 'pointer',
                          borderRadius: '4px',
                          padding: '4px 8px',
                          fontSize: '12px',
                          fontWeight: '500',
                        }}
                      >
                        {credentialsCopied ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  <div style={{ color: '#cbd5e1', fontSize: '12px', marginTop: '12px' }}>
                    <div style={{ marginBottom: '4px' }}>⚠️ Important:</div>
                    <ul style={{ margin: '0 0 0 20px', paddingLeft: 0 }}>
                      <li>{credentials.mustChangePassword ? 'Password must be changed on first login' : ''}</li>
                      <li>Credentials shown only once - store securely</li>
                      <li>Do NOT share this password in unsecured channels</li>
                      <li>Expires in {credentials.expiresIn}</li>
                    </ul>
                  </div>
                </div>

                <button
                  onClick={closeModal}
                  style={{
                    width: '100%',
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, #00d4aa, #0ea5e9)',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff',
                    fontWeight: '600',
                    cursor: 'pointer',
                    marginTop: '20px',
                  }}
                >
                  ✓ Done
                </button>
              </div>
            ) : (
              <div>
                <h2 style={{ color: '#f1f5f9', marginTop: 0, marginBottom: '24px' }}>
                  {step === 1 && 'Step 1: Gym Information'}
                  {step === 2 && 'Step 2: Primary Admin Information'}
                  {step === 3 && 'Step 3: Subscription Details'}
                </h2>

                <form
                  onSubmit={step === 3 ? handleOnboardGym : (e) => { e.preventDefault(); handleNext() }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
                >
                  {/* Step 1: Gym Information */}
                  {step === 1 && (
                    <>
                      <div>
                        <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                          Gym Name *
                        </label>
                        <input
                          type="text"
                          name="gym.name"
                          value={formData.gym.name}
                          onChange={handleInputChange}
                          placeholder="FitCoach Downtown"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#f1f5f9',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Business Email *
                          </label>
                          <input
                            type="email"
                            name="gym.email"
                            value={formData.gym.email}
                            onChange={handleInputChange}
                            placeholder="gym@fitcoach.com"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Business Phone *
                          </label>
                          <input
                            type="tel"
                            name="gym.phone"
                            value={formData.gym.phone}
                            onChange={handleInputChange}
                            placeholder="+1-212-555-0100"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>

                      <div>
                        <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                          Street Address
                        </label>
                        <input
                          type="text"
                          name="gym.address.street"
                          value={formData.gym.address.street}
                          onChange={handleInputChange}
                          placeholder="123 Fitness Avenue"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#f1f5f9',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            City
                          </label>
                          <input
                            type="text"
                            name="gym.address.city"
                            value={formData.gym.address.city}
                            onChange={handleInputChange}
                            placeholder="New York"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            State
                          </label>
                          <input
                            type="text"
                            name="gym.address.state"
                            value={formData.gym.address.state}
                            onChange={handleInputChange}
                            placeholder="NY"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            ZIP Code
                          </label>
                          <input
                            type="text"
                            name="gym.address.zipCode"
                            value={formData.gym.address.zipCode}
                            onChange={handleInputChange}
                            placeholder="10001"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Country
                          </label>
                          <input
                            type="text"
                            name="gym.address.country"
                            value={formData.gym.address.country}
                            onChange={handleInputChange}
                            placeholder="United States"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Step 2: Admin Information */}
                  {step === 2 && (
                    <>
                      <div>
                        <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                          Admin Full Name *
                        </label>
                        <input
                          type="text"
                          name="admin.name"
                          value={formData.admin.name}
                          onChange={handleInputChange}
                          placeholder="John Doe"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#f1f5f9',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                          Admin Login Email *
                        </label>
                        <input
                          type="email"
                          name="admin.email"
                          value={formData.admin.email}
                          onChange={handleInputChange}
                          placeholder="admin@gym.com"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#f1f5f9',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>

                      <div>
                        <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                          Admin Phone *
                        </label>
                        <input
                          type="tel"
                          name="admin.phone"
                          value={formData.admin.phone}
                          onChange={handleInputChange}
                          placeholder="+1-212-555-0101"
                          style={{
                            width: '100%',
                            padding: '10px 12px',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '8px',
                            color: '#f1f5f9',
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    </>
                  )}

                  {/* Step 3: Subscription */}
                  {step === 3 && (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Subscription Plan
                          </label>
                          <select
                            name="subscription.plan"
                            value={formData.subscription.plan}
                            onChange={handleInputChange}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          >
                            <option value="Basic">Basic</option>
                            <option value="Pro">Pro</option>
                            <option value="Enterprise">Enterprise</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Status
                          </label>
                          <select
                            name="subscription.status"
                            value={formData.subscription.status}
                            onChange={handleInputChange}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          >
                            <option value="Trial">Trial</option>
                            <option value="Active">Active</option>
                            <option value="Expired">Expired</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Start Date
                          </label>
                          <input
                            type="date"
                            name="subscription.startDate"
                            value={formData.subscription.startDate}
                            onChange={handleInputChange}
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ color: '#cbd5e1', display: 'block', marginBottom: '8px', fontSize: '14px' }}>
                            Trial Days
                          </label>
                          <input
                            type="number"
                            name="subscription.trialDays"
                            value={formData.subscription.trialDays}
                            onChange={handleInputChange}
                            min="1"
                            max="90"
                            style={{
                              width: '100%',
                              padding: '10px 12px',
                              background: 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.1)',
                              borderRadius: '8px',
                              color: '#f1f5f9',
                              boxSizing: 'border-box',
                            }}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={handleBack}
                        style={{
                          flex: 1,
                          padding: '12px 24px',
                          background: 'rgba(255,255,255,0.1)',
                          border: '1px solid rgba(255,255,255,0.2)',
                          borderRadius: '8px',
                          color: '#cbd5e1',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        ⬅ Back
                      </button>
                    )}
                    {step < 3 ? (
                      <button
                        type="submit"
                        style={{
                          flex: 1,
                          padding: '12px 24px',
                          background: 'linear-gradient(135deg, #00d4aa, #0ea5e9)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: 'pointer',
                        }}
                      >
                        Next ➜
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={onboarding}
                        style={{
                          flex: 1,
                          padding: '12px 24px',
                          background: 'linear-gradient(135deg, #00d4aa, #0ea5e9)',
                          border: 'none',
                          borderRadius: '8px',
                          color: '#fff',
                          fontWeight: '600',
                          cursor: onboarding ? 'not-allowed' : 'pointer',
                          opacity: onboarding ? 0.7 : 1,
                        }}
                      >
                        {onboarding ? 'Onboarding...' : '✅ Onboard Gym'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={closeModal}
                      style={{
                        flex: 1,
                        padding: '12px 24px',
                        background: 'rgba(255,255,255,0.1)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '8px',
                        color: '#cbd5e1',
                        fontWeight: '600',
                        cursor: 'pointer',
                      }}
                    >
                      ❌ Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
