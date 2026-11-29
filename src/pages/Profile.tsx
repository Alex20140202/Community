import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, CalendarDays, MapPin, Link2, Settings, MoreHorizontal, Bell, Mail, UserPlus, UserCheck, Sparkles } from 'lucide-react'
import { useStore } from '../store/store'
import { formatCount } from '../utils/format'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import TweetList from '../components/feed/TweetList'
import TweetItem from '../components/feed/Tweet'
import Modal from '../components/common/Modal'
import { showToast } from '../utils/toast'

const tabs = ['帖子', '回复', '媒体', '喜欢', '书签'] as const
type Tab = typeof tabs[number]

export default function Profile() {
  const { handle } = useParams<{ handle: string }>()
  const { state, dispatch, me } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('帖子')
  const [editOpen, setEditOpen] = useState(false)
  const [edit, setEdit] = useState({ name: '', bio: '', location: '', website: '' })

  const user = state.users.find((u) => u.handle === handle || u.id === handle)
  if (!user) return <div className="page"><div className="empty-state">找不到该用户</div></div>

  const isMe = user.id === me?.id
  const following = state.following.includes(user.id)
  const userTweets = state.tweets.filter((t) => t.authorId === user.id)
  const rootTweets = userTweets.filter((t) => !t.replyTo)
  const replies = userTweets.filter((t) => t.replyTo)
  const media = userTweets.filter((t) => t.images.length > 0)
  const likes = state.tweets.filter((t) => t.likes.includes(user.id))
  const bookmarks = isMe ? state.tweets.filter((t) => t.bookmarks.includes(user.id)) : []

  const list = tab === '帖子' ? rootTweets : tab === '回复' ? replies
    : tab === '媒体' ? media : tab === '喜欢' ? likes : bookmarks

  const openEdit = () => { setEdit({ name: user.name, bio: user.bio, location: user.location ?? '', website: user.website ?? '' }); setEditOpen(true) }
  const saveEdit = () => {
    dispatch({ type: 'UPDATE_PROFILE', patch: { name: edit.name, bio: edit.bio, location: edit.location, website: edit.website } })
    setEditOpen(false); showToast('个人资料已更新')
  }

  return (
    <div className="page profile-page">
      <div className="profile-header-bar">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div><div className="profile-header-name">{user.name}</div><div className="muted">{state.tweets.filter((t) => t.authorId === user.id).length} 条帖子</div></div>
      </div>

      <div className="profile-banner"><img src={user.banner} alt="" /></div>

      <div className="profile-info">
        <div className="profile-avatar-row">
          <Avatar user={user} size={136} className="profile-avatar" />
          {isMe ? (
            <button className="outline-btn profile-action" onClick={openEdit}>编辑个人资料</button>
          ) : (
            <div className="profile-actions">
              <button className="icon-btn outline-icon" title="发私信" onClick={() => { navigate('/messages'); setTimeout(() => window.dispatchEvent(new CustomEvent('open-dm', { detail: user.handle })), 50) }}><Mail size={18} /></button>
              <button className="icon-btn outline-icon" title="通知" onClick={() => showToast('已开启此用户的帖子通知')}><Bell size={18} /></button>
              <button className={following ? 'outline-btn following' : 'primary-btn'} onClick={() => { dispatch({ type: 'TOGGLE_FOLLOW', userId: user.id }); showToast(following ? `已取消关注 ${user.name}` : `已关注 ${user.name}`) }}>
                {following ? <><UserCheck size={17} /> 正在关注</> : <><UserPlus size={17} /> 关注</>}
              </button>
            </div>
          )}
        </div>

        <div className="profile-name-row">
          <h1>{user.name}</h1>
          {user.verified && <VerifiedBadge size={20} />}
          {user.premium && !user.verified && <Sparkles size={17} color="var(--accent)" />}
        </div>
        <div className="profile-handle">@{user.handle}</div>
        <p className="profile-bio">{user.bio}</p>
        <div className="profile-meta">
          {user.location && <span><MapPin size={17} /> {user.location}</span>}
          {user.website && <a href={`https://${user.website}`} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}><Link2 size={17} /> {user.website}</a>}
          <span><CalendarDays size={17} /> 加入于 {user.joined}</span>
        </div>
        <div className="profile-stats">
          <button onClick={() => navigate(`/connections/following/${user.handle}`)}><strong>{formatCount(user.following)}</strong> <span className="muted">正在关注</span></button>
          <button onClick={() => navigate(`/connections/followers/${user.handle}`)}><strong>{formatCount(user.followers + (following ? 1 : 0))}</strong> <span className="muted">关注者</span></button>
        </div>
        {isMe && <div className="profile-premium-note"><Sparkles size={15} /> 星会员 · 蓝色认证标记</div>}
      </div>

      {state.pinnedTweetId && userTweets.some((t) => t.id === state.pinnedTweetId) && (
        <div className="pinned-post">
          <div className="pinned-label">📌 已置顶</div>
          <TweetItem tweet={userTweets.find((t) => t.id === state.pinnedTweetId)!} />
        </div>
      )}

      <div className="profile-tabs tabs">
        {tabs.map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      <TweetList tweets={list} emptyText={tab === '媒体' ? '还没有发布带图片的帖子' : tab === '书签' ? '还没有添加书签' : tab === '喜欢' ? '还没有喜欢的帖子' : '还没有发帖'} />

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="编辑个人资料" width={540}>
        <div className="edit-profile-form">
          <div className="edit-banner"><img src={user.banner} alt="" /><Avatar user={user} size={80} /></div>
          <label>姓名<input value={edit.name} maxLength={30} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
          <label>简介<textarea value={edit.bio} rows={3} maxLength={160} onChange={(e) => setEdit({ ...edit, bio: e.target.value })} /></label>
          <label>所在地<input value={edit.location} maxLength={30} onChange={(e) => setEdit({ ...edit, location: e.target.value })} /></label>
          <label>网站<input value={edit.website} maxLength={60} onChange={(e) => setEdit({ ...edit, website: e.target.value })} /></label>
          <div className="edit-form-actions">
            <button className="outline-btn" onClick={() => setEditOpen(false)}>取消</button>
            <button className="primary-btn" onClick={saveEdit}>保存</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
