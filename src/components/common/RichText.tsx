import { useNavigate } from 'react-router-dom'

interface Props {
  text: string
  className?: string
}

export default function RichText({ text, className = '' }: Props) {
  const navigate = useNavigate()
  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault()
    e.stopPropagation()
    navigate(path)
  }

  const parts: React.ReactNode[] = []
  const regex = /(https?:\/\/[^\s]+|#[\w\u4e00-\u9fa5]+|@[A-Za-z0-9_]+)/g
  let last = 0
  let match: RegExpExecArray | null
  let key = 0
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    const token = match[0]
    if (token.startsWith('#')) {
      parts.push(<a key={key++} href="#" className="link" onClick={(e) => go(e, `/search?q=${encodeURIComponent(token)}`)}>{token}</a>)
    } else if (token.startsWith('@')) {
      parts.push(<a key={key++} href="#" className="link" onClick={(e) => go(e, `/profile/${token.slice(1)}`)}>{token}</a>)
    } else {
      parts.push(<a key={key++} href={token} target="_blank" rel="noreferrer" className="link" onClick={(e) => e.stopPropagation()}>{token.replace(/^https?:\/\//, '')}</a>)
    }
    last = match.index + token.length
  }
  if (last < text.length) parts.push(text.slice(last))

  return <span className={`rich-text ${className}`}>{parts.map((p, i) => <span key={i}>{p}</span>)}</span>
}
