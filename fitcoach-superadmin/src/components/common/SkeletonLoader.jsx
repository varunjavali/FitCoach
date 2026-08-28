import React from 'react'

const shimmerStyle = {
  background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)',
  backgroundSize: '200% 100%',
  animation: 'skeletonShimmer 1.5s infinite',
  borderRadius: '8px',
}

export function SkeletonBox({ width = '100%', height = '20px', style = {} }) {
  return <div style={{ ...shimmerStyle, width, height, ...style }} />
}

export function SkeletonTable({ rows = 5, cols = 6 }) {
  return (
    <div style={{ padding: '16px' }}>
      <style>{`
        @keyframes skeletonShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
      <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
        {Array.from({ length: cols }).map((_, i) => (
          <SkeletonBox key={i} height="24px" style={{ flex: 1 }} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} style={{ display: 'flex', gap: '16px', marginBottom: '12px' }}>
          {Array.from({ length: cols }).map((_, c) => (
            <SkeletonBox key={c} height="36px" style={{ flex: 1 }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonCards({ count = 3 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(240px, 1fr))`, gap: '16px', marginBottom: '24px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
          <SkeletonBox width="40%" height="14px" style={{ marginBottom: '12px' }} />
          <SkeletonBox width="70%" height="32px" />
        </div>
      ))}
    </div>
  )
}
