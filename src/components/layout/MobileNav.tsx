import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Home, Search, Bell, Mail, Users, Bookmark, User, Sparkles } from 'lucide-react'
import { useStore } from '../../store/store'
import Avatar from '../common/Avatar'
import Brand from '../common/Brand'

export default function MobileNav() {
  const { me, unreadNotifications, unreadMessages } = useStore()
  const navigate = useNavigate()
  const [showTop, setShowTop] = useState(false)

  const items = [
    { to: '/', icon: Home },
    { to: '/explore', icon: Search },
    { to: '/communities', icon: Users },
    { to: '/notifications', icon: Bell, badge: unreadNotifications },
    { to: '/messages', icon: Mail, badge: unreadMessages },
  ]

  return (
    <>
      <header className="mobile-header">
        <button onClick={() => setShowTop(!showTop)}><Avatar user={me} size={32} /></button>
        <button className="mobile-logo" onClick={() => navigate('/')} aria-label="星社区">
          <Brand size={24} />
        </button>
        <button onClick={() => navigate('/settings')}><Sparkles size={20} /></button>
        {showTop && (
          <div className="mobile-top-menu">
            <button onClick={() => { navigate(`/profile/${me?.handle}`); setShowTop(false) }}><User size={18} /> 个人资料</button>
            <button onClick={() => { navigate('/bookmarks'); setShowTop(false) }}><Bookmark size={18} /> 书签</button>
          </div>
        )}
      </header>
      <nav className="mobile-bottom-nav">
        {items.map(({ to, icon: Icon, badge }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>
            <span className="nav-item__icon"><Icon size={24} />{!!badge && badge > 0 && <span className="nav-badge">{badge}</span>}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
