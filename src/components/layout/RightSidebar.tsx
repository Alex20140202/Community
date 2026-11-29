import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MoreHorizontal, Sparkles, Users } from 'lucide-react'
import { useStore } from '../../store/store'
import { seedTrends } from '../../data/seed'
import { formatCount } from '../../utils/format'
import { showToast } from '../../utils/toast'
import Avatar from '../common/Avatar'
import VerifiedBadge from '../common/VerifiedBadge'

export default function RightSidebar() {
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const suggestions = state.users
    .filter((u) => u.id !== state.currentUserId && !state.following.includes(u.id))
    .slice(0, 3)
  const suggestedCommunities = state.communities.slice(0, 3)

  return (
    <aside className="right-sidebar">
      <div className="right-inner">
        <form className="search-box" onSubmit={(e) => { e.preventDefault(); navigate(`/search?q=${encodeURIComponent(query)}`) }}>
          <Search size={19} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索" />
        </form>

        <section className="panel premium-panel">
          <h2>订阅星会员</h2>
          <p>解锁编辑帖子、更长内容和蓝色认证标记，支持你喜欢的创作者。</p>
          <button className="primary-btn" onClick={() => showToast('星会员订阅功能即将上线')}>订阅</button>
        </section>

        <section className="panel trends-panel">
          <div className="panel-head"><h2>正在发生</h2><button className="icon-btn icon-btn--small"><MoreHorizontal size={18} /></button></div>
          {seedTrends.map((trend) => (
            <button key={trend.title} className="trend-row" onClick={() => navigate(`/search?q=${encodeURIComponent(trend.title)}`)}>
              <div className="trend-meta">{trend.category} · 热门</div>
              <div className="trend-title">{trend.title}</div>
              <div className="trend-count">{trend.count}</div>
            </button>
          ))}
          <button className="panel-more" onClick={() => navigate('/explore')}>显示更多</button>
        </section>

        {state.followedTopics.length > 0 && (
          <section className="panel topics-panel">
            <h2>你关注的话题</h2>
            {state.followedTopics.map((topic) => (
              <div key={topic} className="topic-row">
                <button onClick={() => navigate(`/search?q=${encodeURIComponent(topic)}`)}>#{topic}</button>
                <button className="topic-unfollow" onClick={() => { dispatch({ type: 'TOGGLE_TOPIC', topic }); showToast(`已取消关注 #${topic}`) }}>取消关注</button>
              </div>
            ))}
            <button className="panel-more" onClick={() => navigate('/explore')}>发现更多话题</button>
          </section>
        )}

        {suggestions.length > 0 && (
          <section className="panel follow-panel">
            <h2>推荐关注</h2>
            {suggestions.map((user) => (
              <div key={user.id} className="user-row" onClick={() => navigate(`/profile/${user.handle}`)}>
                <Avatar user={user} size={40} />
                <div className="user-row__info">
                  <div className="user-row__name">{user.name} {user.verified && <VerifiedBadge size={15} />}</div>
                  <div className="user-row__handle">@{user.handle}</div>
                </div>
                <button className="follow-btn" onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_FOLLOW', userId: user.id }); showToast(`已关注 ${user.name}`) }}>关注</button>
              </div>
            ))}
            <button className="panel-more" onClick={() => navigate('/explore')}>显示更多</button>
          </section>
        )}

        <section className="panel">
          <div className="panel-head"><h2>推荐社区</h2><Users size={18} className="muted" /></div>
          {suggestedCommunities.map((c) => (
            <div key={c.id} className="user-row" onClick={() => navigate(`/community/${c.id}`)}>
              <Avatar src={c.icon} name={c.name} size={40} rounded={false} />
              <div className="user-row__info">
                <div className="user-row__name">{c.name}</div>
                <div className="user-row__handle">{formatCount(c.members)} 位成员</div>
              </div>
            </div>
          ))}
          <button className="panel-more" onClick={() => navigate('/communities')}>浏览所有社区</button>
        </section>

        <div className="right-footer">
          <a href="#">服务条款</a><a href="#">隐私政策</a><a href="#">Cookie 政策</a>
          <a href="#">无障碍</a><a href="#">广告信息</a>
          <span>© 2026 星社区 · 仅供演示</span>
        </div>
      </div>
    </aside>
  )
}
