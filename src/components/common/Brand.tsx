import { useId } from 'react'

export default function Brand({ size = 28, withName = false }: { size?: number; withName?: boolean }) {
  const gradientId = useId().replace(/:/g, '')
  const mark = (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#4cc2ff" />
          <stop offset="100%" stopColor="#7856ff" />
        </linearGradient>
      </defs>
      <path fill={`url(#${gradientId})`} d="M16 2.5l3.1 8.4 8.4 3.1-8.4 3.1L16 25.5l-3.1-8.4-8.4-3.1 8.4-3.1z" />
      <circle cx="25" cy="24" r="3" fill="#00d4a0" />
    </svg>
  )
  if (!withName) return <span className="brand-mark">{mark}</span>
  return (
    <span className="brand-lockup">
      {mark}
      <strong>星社区</strong>
    </span>
  )
}
