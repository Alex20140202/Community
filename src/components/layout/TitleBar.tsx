import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Minus, Square, X, Moon, Sun, Search, CircleHelp, Settings2, FilePlus2, Save, UserRound } from 'lucide-react'
import Brand from '../common/Brand'
import { useStore } from '../../store/store'
import { showToast } from '../../utils/toast'
import Modal from '../common/Modal'

type MenuName = 'file' | 'edit' | 'view' | 'help'

export default function TitleBar({ onCompose, onShortcuts }: { onCompose: () => void; onShortcuts: () => void }) {
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [menu, setMenu] = useState<MenuName | null>(null)
  const [query, setQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const focus = () => { searchRef.current?.focus(); searchRef.current?.select() }
    window.addEventListener('focus-global-search', focus)
    return () => window.removeEventListener('focus-global-search', focus)
  }, [])

  const menus: Record<MenuName, { label: string; icon: React.ReactNode; action: () => void }[]> = {
    file: [
      { label: '新建帖子', icon: <FilePlus2 size={16} />, action: onCompose },
      { label: '保存草稿', icon: <Save size={16} />, action: () => window.dispatchEvent(new CustomEvent('save-active-draft')) },
      { label: '个人资料', icon: <UserRound size={16} />, action: () => navigate(`/profile/${state.currentUserId}`) },
    ],
    edit: [
      { label: '查找内容', icon: <Search size={16} />, action: () => searchRef.current?.focus() },
      { label: '偏好设置', icon: <Settings2 size={16} />, action: () => navigate('/settings') },
    ],
    view: [
      { label: state.darkMode ? '切换到浅色模式' : '切换到深色模式', icon: state.darkMode ? <Sun size={16} /> : <Moon size={16} />, action: () => dispatch({ type: 'TOGGLE_THEME' }) },
      { label: '探索', icon: <Search size={16} />, action: () => navigate('/explore') },
      { label: '空间', icon: <CircleHelp size={16} />, action: () => navigate('/spaces') },
    ],
    help: [
      { label: '键盘快捷键', icon: <CircleHelp size={16} />, action: onShortcuts },
      { label: '关于星社区', icon: <CircleHelp size={16} />, action: () => showToast('星社区 1.0.0 · 本地演示应用') },
    ],
  }

  return (
    <header className="title-bar" onMouseLeave={() => setMenu(null)}>
      <div className="title-bar__left">
        <Brand size={22} withName />
        <nav className="title-menu">
          {([['file', '文件'], ['edit', '编辑'], ['view', '查看'], ['help', '帮助']] as [MenuName, string][]).map(([key, label]) => (
            <div key={key} className="title-menu__wrap">
              <button className={menu === key ? 'active' : ''} onClick={() => setMenu(menu === key ? null : key)}>{label}</button>
              {menu === key && (
                <div className="title-menu__dropdown">
                  {menus[key].map((item) => (
                    <button key={item.label} onClick={() => { item.action(); setMenu(null) }}>{item.icon}{item.label}</button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="title-bar__center">
        <form className="global-search" onSubmit={(e) => { e.preventDefault(); if (query.trim()) { navigate(`/search?q=${encodeURIComponent(query.trim())}`); searchRef.current?.blur() } }}>
          <Search size={15} />
          <input id="global-search" ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索社区内容…" />
          <kbd>⌘ K</kbd>
        </form>
      </div>

      <div className="title-bar__right">
        <button className="window-btn" title="浅色 / 深色" onClick={() => dispatch({ type: 'TOGGLE_THEME' })}>
          {state.darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button className="window-btn" title="最小化（演示）" onClick={() => showToast('演示窗口无法最小化')}><Minus size={16} /></button>
        <button className="window-btn" title="最大化（演示）" onClick={() => showToast('演示窗口已最大化')}><Square size={14} /></button>
        <button className="window-btn window-btn--close" title="关闭（演示）" onClick={() => showToast('演示窗口无法关闭')}><X size={16} /></button>
      </div>
    </header>
  )
}
