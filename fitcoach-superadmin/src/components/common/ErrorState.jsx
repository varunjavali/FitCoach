import React from 'react'

export default function ErrorState({
  title = 'Something went wrong',
  message = 'We couldn\'t load your data right now. Please try again.',
  onRetry,
}) {
  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: '460px', margin: '0 auto' }}>
      <div style={{ fontSize: '56px', marginBottom: '16px', lineHeight: 1 }}>⚠️</div>
      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f87171', marginBottom: '8px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.5', marginBottom: onRetry ? '24px' : '0' }}>
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            padding: '10px 24px',
            background: 'rgba(239,68,68,0.15)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px',
            color: '#f87171',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'Inter,sans-serif',
          }}
        >
          🔄 Try Again
        </button>
      )}
    </div>
  )
}
