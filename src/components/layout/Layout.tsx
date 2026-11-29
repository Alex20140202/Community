import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import RightSidebar from './RightSidebar'
import MobileNav from './MobileNav'
import TitleBar from './TitleBar'
import StatusBar from './StatusBar'
import Modal from '../common/Modal'
import ComposeBox from '../feed/ComposeBox'
import Toast from '../common/Toast'
import { useStore } from '../../store/store'

export default function Layout() {
  const { dispatch } = useStore()
  const navigate = useNavigate()
  const [composeOpen, setComposeOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [draft, setDraft] = useState({ text: '', images: [] as string[] })
  const pendingG = useRef(false)
  const gTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const onDraftChange = useCallback((value: { text: string; images: string[] }) => setDraft(value), [])

  const closeCompose = () => {
    if (draft.text.trim() || draft.images.length) {
      dispatch({ type: 'SAVE_DRAFT', text: draft.text, images: draft.images })
    }
    setDraft({ text: '', images: [] })
    setComposeOpen(false)
  }

  useEffect(() => {
    const open = () => setComposeOpen(true)
    const saveDraft = () => {
      if (draft.text.trim() || draft.images.length) {
        dispatch({ type: 'SAVE_DRAFT', text: draft.text, images: draft.images })
        setDraft({ text: '', images: [] })
      }
    }
    window.addEventListener('open-compose', open)
    window.addEventListener('save-active-draft', saveDraft)
    return () => {
      window.removeEventListener('open-compose', open)
      window.removeEventListener('save-active-draft', saveDraft)
    }
  }, [draft, dispatch])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        window.dispatchEvent(new CustomEvent('focus-global-search'))
        return
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (pendingG.current) {
        pendingG.current = false
        if (gTimer.current) clearTimeout(gTimer.current)
        const routes: Record<string, string> = { h: '/', e: '/explore', m: '/messages', c: '/communities', n: '/notifications', b: '/bookmarks' }
        if (routes[key]) { e.preventDefault(); navigate(routes[key]) }
        return
      }
      if (key === 'g') {
        pendingG.current = true
        gTimer.current = setTimeout(() => { pendingG.current = false }, 900)
      } else if (key === 'n') { e.preventDefault(); setComposeOpen(true) }
      else if (key === '/') { e.preventDefault(); window.dispatchEvent(new CustomEvent('focus-global-search')) }
      else if (key === '?') { e.preventDefault(); setShortcutsOpen(true) }
      else if (key === 'escape') { setComposeOpen(false); setShortcutsOpen(false) }
    }
    window.addEventListener('keydown', handler)
    return () => { window.removeEventListener('keydown', handler); if (gTimer.current) clearTimeout(gTimer.current) }
  }, [navigate])

  return (
    <div className="desktop-app">
      <TitleBar onCompose={() => setComposeOpen(true)} onShortcuts={() => setShortcutsOpen(true)} />
      <div className="desktop-workspace">
        <Sidebar />
        <main className="main-column"><Outlet /></main>
        <RightSidebar />
      </div>
      <MobileNav />
      <StatusBar onShortcuts={() => setShortcutsOpen(true)} />

      <button className="fab" onClick={() => setComposeOpen(true)} aria-label="发帖">＋</button>

      <Modal open={composeOpen} onClose={closeCompose} width={600}>
        <div className="compose-modal-head">
          <h2>撰写新帖子</h2>
          <button className="icon-btn icon-btn--small" onClick={closeCompose} aria-label="关闭">×</button>
        </div>
        <ComposeBox autoFocus compact onDraftChange={onDraftChange} onPosted={() => { setDraft({ text: '', images: [] }); setComposeOpen(false) }} />
      </Modal>

      <Modal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="键盘快捷键" width={520}>
        <div className="shortcut-list">
          {[
            ['N', '打开发帖窗口'], ['⌘ / Ctrl + K', '聚焦搜索栏'], ['/', '聚焦搜索栏'],
            ['G 然后 H', '返回首页'], ['G 然后 E', '前往探索'], ['G 然后 M', '前往私信'],
            ['G 然后 C', '前往社区'], ['G 然后 B', '前往书签'], ['?', '显示快捷键帮助'], ['Esc', '关闭弹窗'],
          ].map(([key, label]) => <div key={key} className="shortcut-row"><kbd>{key}</kbd><span>{label}</span></div>)}
        </div>
      </Modal>
      <Toast />
    </div>
  )
}
