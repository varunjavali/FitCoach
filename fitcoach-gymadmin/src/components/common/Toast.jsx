import React, { createContext, useContext, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = (message, type = 'info', duration = 3000) => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, duration)
  }

  const showSuccess = (msg) => addToast(msg, 'success')
  const showError = (msg) => addToast(msg, 'error')
  const showInfo = (msg) => addToast(msg, 'info')

  return (
    <ToastContext.Provider value={{ showSuccess, showError, showInfo }}>
      {children}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 2000, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {toasts.map((t) => {
          const bg = t.type === 'success' ? '#059669' : t.type === 'error' ? '#dc2626' : '#0284c7'
          const icon = t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : 'ℹ️'
          return (
            <div
              key={t.id}
              style={{
                background: bg, color: '#fff', padding: '12px 18px', borderRadius: '10px',
                fontSize: '14px', fontWeight: '600', boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                display: 'flex', alignItems: 'center', gap: '10px', minWidth: '260px',
                fontFamily: 'Inter,sans-serif',
              }}
            >
              <span>{icon}</span>
              <span>{t.message}</span>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext) || {
    showSuccess: (m) => alert(`✅ ${m}`),
    showError: (m) => alert(`❌ ${m}`),
    showInfo: (m) => console.log(m),
  }
}
