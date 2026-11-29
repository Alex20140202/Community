import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'

export default function Toast() {
  const [message, setMessage] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const handler = (e: Event) => {
      setMessage((e as CustomEvent).detail)
      setVisible(true)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(false), 2600)
    }
    window.addEventListener('app-toast', handler)
    return () => { window.removeEventListener('app-toast', handler); clearTimeout(timer) }
  }, [])

  return (
    <div className={`toast ${visible ? 'toast--visible' : ''}`}>
      <CheckCircle2 size={20} />
      <span>{message}</span>
    </div>
  )
}
