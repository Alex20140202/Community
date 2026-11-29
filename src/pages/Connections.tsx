import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Search } from 'lucide-react'
import { useStore } from '../store/store'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import { showToast } from '../utils/toast'

export default function Connections() {
  const { mode = 'following', handle } = useParams<{ mode: string; handle: string }>()
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const user = state.users.find((u) => u.handle === handle || u.id === handle)

  if (!user) return <div className="page"><div className="empty-state">找不到该用户</div></div>

  const ids = mode === 'followers'
    ? state.users.filter((u) => state.following.includes(user.id) || u.followers > 0).map((u) => u.id).slice(0, 12)
    : state.following
  const list = ids.map((id) => state.users.find((u) => u.id === id)).filter((u) => u && u.id !== user.id)
    .filter((u) => !query || u!.name.includes(query) || u!.handle.includes(query))

  return (
    <div className="page connections-page">
      <div className="profile-header-bar">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div>
          <div className="profile-header-name">{mode === 'followers' ? '关注者' : '正在关注'}</div>
          <div className="muted small">@{user.handle}</div>
        </div>
      </div>
      <div className="tabs">
        <button className={mode === 'following' ? 'active' : ''} onClick={() => navigate(`/connections/following/${user.handle}`)}>正在关注</button>
        <button className={mode === 'followers' ? 'active' : ''} onClick={() => navigate(`/connections/followers/${user.handle}`)}>关注者</button>
      </div>
      <div className="communities-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索用户" /></div>
      {list.length ? list.map((u) => {
        const isFollowing = state.following.includes(u!.id)
        const isMe = u!.id === state.currentUserId
        return (
          <div key={u!.id} className="explore-user" onClick={() => navigate(`/profile/${u!.handle}`)}>
            <Avatar user={u} size={48} />
            <div className="explore-user__info">
              <div className="explore-user__name">{u!.name} {u!.verified && <VerifiedBadge size={15} />}</div>
              <div className="muted">@{u!.handle}</div>
              <div className="explore-user__bio">{u!.bio}</div>
            </div>
            {!isMe && <button className={isFollowing ? 'follow-btn following' : 'follow-btn'}
              onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_FOLLOW', userId: u!.id }); showToast(isFollowing ? '已取消关注' : `已关注 ${u!.name}`) }}>
              {isFollowing ? '正在关注' : '关注'}
            </button>}
          </div>
        )
      }) : <div className="empty-state">这里还没有用户</div>}
    </div>
  )
}
