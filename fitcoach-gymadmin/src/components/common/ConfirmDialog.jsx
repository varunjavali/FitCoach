import React from 'react'

export default function ConfirmDialog({
  isOpen,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Delete',
  cancelText = 'Cancel',
  isDangerous = true,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100,
      }}
      onClick={(e) => e.target === e.currentTarget && !isLoading && onCancel()}
    >
      <div
        style={{
          background: '#1a1d2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px',
          padding: '28px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ fontSize: '32px', marginBottom: '12px' }}>{isDangerous ? '⚠️' : '❓'}</div>
        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>{title}</h3>
        <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.5', marginBottom: '24px' }}>{message}</p>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onCancel}
            disabled={isLoading}
            style={{
              flex: 1, padding: '10px 16px', background: 'rgba(255,255,255,0.08)', border: 'none',
              borderRadius: '10px', color: '#f1f5f9', fontWeight: '600', fontSize: '14px', cursor: 'pointer',
              fontFamily: 'Inter,sans-serif', opacity: isLoading ? 0.6 : 1,
            }}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            style={{
              flex: 1, padding: '10px 16px',
              background: isDangerous ? 'linear-gradient(135deg,#ef4444,#dc2626)' : 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
              border: 'none', borderRadius: '10px', color: '#fff', fontWeight: '600', fontSize: '14px', cursor: 'pointer',
              fontFamily: 'Inter,sans-serif', opacity: isLoading ? 0.6 : 1,
            }}
          >
            {isLoading ? 'Processing…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
