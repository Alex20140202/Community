import { useEffect, useState } from 'react'
import { Circle, Wifi, Moon, Sun } from 'lucide-react'
import { useStore } from '../../store/store'

export default function StatusBar({ onShortcuts }: { onShortcuts: () => void }) {
  const { state, dispatch } = useStore()
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  return (
    <footer className="status-bar">
      <div className="status-bar__left">
        <Circle size={9} fill="#00ba7c" color="#00ba7c" />
        <span>已连接</span>
        <Wifi size={14} />
        <span className="status-sep">·</span>
        <span>{state.users.length + 1284} 位成员在线</span>
      </div>
      <button className="status-bar__center" onClick={onShortcuts}>
        <kbd>N</kbd> 发帖 <span className="status-sep">·</span> <kbd>⌘ K</kbd> 搜索 <span className="status-sep">·</span> <kbd>G H</kbd> 首页 <span className="status-sep">·</span> <kbd>?</kbd> 快捷键
      </button>
      <div className="status-bar__right">
        <button className="status-icon" title="切换主题" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
          {state.darkMode ? <Moon size={13} /> : <Sun size={13} />}
        </button>
        <span>{now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
        <span className="status-sep">·</span>
        <span>星社区 v1.0</span>
      </div>
    </footer>
  )
}
