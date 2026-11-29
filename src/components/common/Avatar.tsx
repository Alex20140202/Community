import type { User } from '../../types'

interface Props {
  user?: User
  src?: string
  name?: string
  size?: number
  onClick?: (e: React.MouseEvent) => void
  className?: string
  rounded?: boolean
}

export default function Avatar({ user, src, name, size = 40, onClick, className = '', rounded = true }: Props) {
  const image = src ?? user?.avatar
  const label = name ?? user?.name ?? ''
  if (!image) return <span className={`avatar avatar--placeholder ${className}`} style={{ width: size, height: size, borderRadius: rounded ? '50%' : 8 }} />
  const content = <img src={image} alt={label} width={size} height={size} draggable={false} style={{ borderRadius: rounded ? '50%' : 8 }} />
  return onClick ? (
    <button className={`avatar ${className}`} style={{ width: size, height: size }} onClick={onClick} aria-label={label}>{content}</button>
  ) : (
    <span className={`avatar ${className}`} style={{ width: size, height: size }}>{content}</span>
  )
}
