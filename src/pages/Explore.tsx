import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, TrendingUp, Sparkles, Users, Mail } from 'lucide-react'
import { useStore } from '../store/store'
import { seedTrends } from '../data/seed'
import { formatCount } from '../utils/format'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import { showToast } from '../utils/toast'

const categories = ['全部', '科技', '娱乐', '体育', '设计', '摄影', '商业', '游戏']

export default function Explore() {
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('全部')

  const creators = state.users.filter((u) => u.id !== state.currentUserId).slice(0, 6)

  return (
    <div className="page explore-page">
      <div className="explore-search-wrap">
        <Search size={20} />
        <input value={query} onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/search?q=${encodeURIComponent(query)}`) }}
          placeholder="搜索星社区" />
      </div>
      <div className="category-chips">
        {categories.map((c) => <button key={c} className={category === c ? 'active' : ''} onClick={() => setCategory(c)}>{c}</button>)}
      </div>

      <div className="explore-section-head"><TrendingUp size={20} /> <h2>为你推荐</h2></div>
      {seedTrends.map((trend, i) => (
        <div key={trend.title} className="explore-trend" role="button" tabIndex={0} onClick={() => navigate(`/search?q=${encodeURIComponent(trend.title)}`)}>
          <span className="explore-trend__rank">{i + 1}</span>
          <div>
            <div className="explore-trend__cat">{trend.category}</div>
            <div className="explore-trend__title">{trend.title}</div>
            <div className="explore-trend__count">{trend.count}</div>
          </div>
          <button className={`topic-follow ${state.followedTopics.includes(trend.title) ? 'following' : ''}`}
            onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_TOPIC', topic: trend.title }); showToast(state.followedTopics.includes(trend.title) ? `已取消关注 #${trend.title}` : `已关注 #${trend.title}`) }}>
            {state.followedTopics.includes(trend.title) ? '已关注' : '关注'}
          </button>
        </div>
      ))}

      <div className="explore-section-head"><Sparkles size={20} /> <h2>你可能感兴趣的人</h2></div>
      {creators.map((user) => {
        const isFollowing = state.following.includes(user.id)
        return (
          <div key={user.id} className="explore-user" onClick={() => navigate(`/profile/${user.handle}`)}>
            <Avatar user={user} size={48} />
            <div className="explore-user__info">
              <div className="explore-user__name">{user.name} {user.verified && <VerifiedBadge size={16} />}</div>
              <div className="muted">@{user.handle}</div>
              <div className="explore-user__bio">{user.bio}</div>
            </div>
            <div className="explore-user__actions">
              <button className="icon-btn icon-btn--small" title="发私信" onClick={(e) => { e.stopPropagation(); navigate('/messages'); setTimeout(() => window.dispatchEvent(new CustomEvent('open-dm', { detail: user.handle })), 50) }}><Mail size={18} /></button>
              <button className={isFollowing ? 'follow-btn following' : 'follow-btn'}
                onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_FOLLOW', userId: user.id }); showToast(isFollowing ? '已取消关注' : `已关注 ${user.name}`) }}>
                {isFollowing ? '正在关注' : '关注'}
              </button>
            </div>
          </div>
        )
      })}

      <div className="explore-section-head"><Users size={20} /> <h2>热门社区</h2></div>
      {state.communities.map((c) => (
        <button key={c.id} className="explore-community" onClick={() => navigate(`/community/${c.id}`)}>
          <Avatar src={c.icon} name={c.name} size={48} rounded={false} />
          <div>
            <div className="explore-user__name">{c.name}</div>
            <div className="muted">{formatCount(c.members)} 位成员</div>
          </div>
        </button>
      ))}
    </div>
  )
}
