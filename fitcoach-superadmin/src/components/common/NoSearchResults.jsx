import React from 'react'

export default function NoSearchResults({ searchTerm = '', onClear }) {
  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: '460px', margin: '0 auto' }}>
      <div style={{ fontSize: '56px', marginBottom: '16px', lineHeight: 1 }}>🔍</div>
      <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>No Results Found</h3>
      <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: '1.5', marginBottom: '24px' }}>
        We couldn't find anything matching <strong style={{ color: '#0ea5e9' }}>"{searchTerm}"</strong>.
      </p>
      {onClear && (
        <button
          onClick={onClear}
          style={{
            padding: '10px 24px',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '10px',
            color: '#f1f5f9',
            fontWeight: '600',
            fontSize: '14px',
            cursor: 'pointer',
            fontFamily: 'Inter,sans-serif',
          }}
        >
          Clear Search Filter
        </button>
      )}
    </div>
  )
}
