import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Repeat2, UserPlus, MessageCircle, AtSign, Quote, Settings2 } from 'lucide-react'
import { useStore } from '../store/store'
import { formatTime } from '../utils/format'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import Tweet from '../components/feed/Tweet'
import { showToast } from '../utils/toast'

const tabs = ['全部', '已验证', '提及', '喜欢', '转帖', '关注'] as const
type Tab = typeof tabs[number]

const iconMap = {
  like: { icon: Heart, color: '#f91880', label: '喜欢了你的帖子' },
  repost: { icon: Repeat2, color: '#00ba7c', label: '转帖了你的帖子' },
  follow: { icon: UserPlus, color: '#1d9bf0', label: '关注了你' },
  reply: { icon: MessageCircle, color: '#1d9bf0', label: '回复了你的帖子' },
  mention: { icon: AtSign, color: '#1d9bf0', label: '提到了你' },
  quote: { icon: Quote, color: '#1d9bf0', label: '引用了你的帖子' },
}

export default function Notifications() {
  const { state, dispatch, userById, tweetById } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('全部')

  useEffect(() => { dispatch({ type: 'MARK_NOTIFICATIONS_READ' }) }, [dispatch])

  const filtered = state.notifications.filter((n) => {
    if (tab === '全部') return true
    if (tab === '已验证') return userById(n.actorId)?.verified
    if (tab === '提及') return n.type === 'mention' || n.type === 'reply'
    if (tab === '喜欢') return n.type === 'like'
    if (tab === '转帖') return n.type === 'repost'
    if (tab === '关注') return n.type === 'follow'
    return true
  })

  return (
    <div className="page notifications-page">
      <div className="page-header page-header--stacked">
        <div className="page-title-row"><h1>通知</h1><button className="icon-btn icon-btn--small" onClick={() => showToast('通知设置即将上线')}><Settings2 size={19} /></button></div>
        <div className="tabs tabs--scroll">
          {tabs.map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </div>
      {filtered.length === 0 ? <div className="empty-state">暂无通知</div> : (
        <div className="notification-list">
          {filtered.map((n) => {
            const actor = userById(n.actorId)
            const info = iconMap[n.type]
            const Icon = info.icon
            const tweet = n.tweetId ? tweetById(n.tweetId) : null
            return (
              <div key={n.id} className={`notification ${!n.read ? 'unread' : ''}`}
                onClick={() => {
                  if (n.type === 'follow') navigate(`/profile/${actor?.handle}`)
                  else if (tweet) navigate(`/status/${tweet.id}`)
                }}>
                <div className="notification-icon" style={{ color: info.color }}><Icon size={30} fill={n.type === 'like' ? 'currentColor' : 'none'} /></div>
                <div className="notification-body">
                  <div className="notification-actor-row">
                    <Avatar user={actor} size={28} />
                    <button className="notification-name" onClick={(e) => { e.stopPropagation(); navigate(`/profile/${actor?.handle}`) }}>{actor?.name}</button>
                    {actor?.verified && <VerifiedBadge size={15} />}
                    <span className="muted">@{actor?.handle} · {formatTime(n.createdAt)}</span>
                  </div>
                  <div className="notification-label">{info.label}</div>
                  {n.text && <div className="notification-text">{n.text}</div>}
                  {tweet && <div className="notification-tweet"><Tweet tweet={tweet} hideActions showReplyContext={false} /></div>}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
