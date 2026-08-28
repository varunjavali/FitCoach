import React from 'react'

export default function EmptyState({
  icon = '📦',
  title = 'No Data Available',
  description = 'There are currently no items to display.',
  actionLabel,
  onAction,
}) {
  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: '460px', margin: '0 auto' }}>
      <div style={{ fontSize: '56px', marginBottom: '16px', lineHeight: 1 }}>{icon}</div>
      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.5', marginBottom: actionLabel ? '24px' : '0' }}>
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          style={{
            padding: '10px 24px',
            background: 'linear-gradient(135deg,#00d4aa,#0ea5e9)',
            border: 'none',
            borderRadius: '10px',
            color: '#fff',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'Inter,sans-serif',
            boxShadow: '0 4px 12px rgba(0,212,170,0.25)',
          }}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
