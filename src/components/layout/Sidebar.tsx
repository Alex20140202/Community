import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Home, Search, Bell, Mail, Bookmark, Users, List, User, MoreHorizontal,
  Feather, Moon, Sun, Settings, LogOut, Sparkles, FilePenLine, Radio,
} from 'lucide-react'
import Brand from '../common/Brand'
import { useStore } from '../../store/store'
import Avatar from '../common/Avatar'
import VerifiedBadge from '../common/VerifiedBadge'
import Modal from '../common/Modal'

const navItems = [
  { to: '/', label: '首页', icon: Home },
  { to: '/explore', label: '探索', icon: Search },
  { to: '/notifications', label: '通知', icon: Bell, badge: true },
  { to: '/messages', label: '私信', icon: Mail, msgBadge: true },
  { to: '/bookmarks', label: '书签', icon: Bookmark },
  { to: '/drafts', label: '草稿与定时', icon: FilePenLine },
  { to: '/communities', label: '社区', icon: Users },
  { to: '/lists', label: '列表', icon: List },
  { to: '/profile/me', label: '个人资料', icon: User },
]

export default function Sidebar() {
  const { me, state, dispatch, unreadNotifications, unreadMessages } = useStore()
  const navigate = useNavigate()
  const [moreOpen, setMoreOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        <button className="logo-btn" onClick={() => navigate('/')} aria-label="星社区 首页">
          <Brand size={30} />
        </button>

        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon, badge, msgBadge }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-item__icon">
                <Icon size={26} />
                {badge && unreadNotifications > 0 && <span className="nav-badge">{unreadNotifications}</span>}
                {msgBadge && unreadMessages > 0 && <span className="nav-badge">{unreadMessages}</span>}
              </span>
              <span className="nav-item__label">{label}</span>
            </NavLink>
          ))}
          <button className="nav-item" onClick={() => setMoreOpen(true)}>
            <span className="nav-item__icon"><MoreHorizontal size={26} /></span>
            <span className="nav-item__label">更多</span>
          </button>
        </nav>

        <button className="primary-btn sidebar-post" onClick={() => window.dispatchEvent(new CustomEvent('open-compose'))}>
          <Feather size={22} /> <span>发帖</span>
        </button>

        <div style={{ flex: 1 }} />

        <button className="account-btn" onClick={() => setAccountOpen(!accountOpen)}>
          <Avatar user={me} size={34} />
          <div className="account-info">
            <div className="account-name">{me?.name} {me?.verified && <VerifiedBadge size={15} />}</div>
            <div className="account-handle">@{me?.handle}</div>
          </div>
          <MoreHorizontal size={18} />
        </button>
        {accountOpen && (
          <div className="account-menu">
            <button onClick={() => { dispatch({ type: 'TOGGLE_THEME' }); setAccountOpen(false) }}>
              {state.darkMode ? <Sun size={18} /> : <Moon size={18} />}
              {state.darkMode ? '切换到浅色模式' : '切换到深色模式'}
            </button>
            <button onClick={() => { setAccountOpen(false); navigate('/settings') }}><Settings size={18} /> 设置与隐私</button>
            <button onClick={() => { if (window.confirm('确定要重置所有数据吗？')) { dispatch({ type: 'RESET' }); setAccountOpen(false); navigate('/') } }}><LogOut size={18} /> 重置演示数据</button>
          </div>
        )}
      </div>

      <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="更多" width={500}>
        <div className="more-grid">
          <button onClick={() => { navigate('/lists'); setMoreOpen(false) }}><List size={22} /> 列表</button>
          <button onClick={() => { navigate('/communities'); setMoreOpen(false) }}><Users size={22} /> 社区</button>
          <button onClick={() => { navigate('/drafts'); setMoreOpen(false) }}><FilePenLine size={22} /> 草稿与定时</button>
          <button onClick={() => { navigate('/spaces'); setMoreOpen(false) }}><Radio size={22} /> 空间</button>
          <button onClick={() => { navigate('/settings'); setMoreOpen(false) }}><Settings size={22} /> 设置</button>
          <button onClick={() => { dispatch({ type: 'TOGGLE_THEME' }); setMoreOpen(false) }}>{state.darkMode ? <Sun size={22} /> : <Moon size={22} />} {state.darkMode ? '浅色模式' : '深色模式'}</button>
        </div>
      </Modal>
    </aside>
  )
}
