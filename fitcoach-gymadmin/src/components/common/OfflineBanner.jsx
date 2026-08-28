import React, { useState, useEffect } from 'react'

export default function OfflineBanner({ onRetry }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  if (isOnline) return null

  return (
    <div
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 3000,
        background: 'linear-gradient(135deg, #ef4444, #b91c1c)', color: '#fff',
        padding: '10px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontSize: '13px', fontWeight: '600', boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontSize: '16px' }}>📡</span>
        <span>No Internet Connection. You are currently offline.</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.4)',
            borderRadius: '6px', color: '#fff', padding: '4px 12px', fontSize: '12px',
            cursor: 'pointer', fontWeight: '700',
          }}
        >
          Retry Connection
        </button>
      )}
    </div>
  )
}
