import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, ArrowLeft, Mail } from 'lucide-react'
import { useStore } from '../store/store'
import TweetList from '../components/feed/TweetList'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import { showToast } from '../utils/toast'

const tabs = ['热门', '最新', '用户', '媒体'] as const

export default function Search() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { state, dispatch } = useStore()
  const q = params.get('q') ?? ''
  const [tab, setTab] = useState<typeof tabs[number]>('热门')
  const [input, setInput] = useState(q)

  const lower = q.toLowerCase()
  const tweets = state.tweets.filter((t) => t.text.toLowerCase().includes(lower))
  const users = state.users.filter((u) => u.name.toLowerCase().includes(lower) || u.handle.toLowerCase().includes(lower) || u.bio.toLowerCase().includes(lower))
  const media = tweets.filter((t) => t.images.length > 0)

  const list = tab === '用户' ? [] : tab === '媒体' ? media : tweets

  return (
    <div className="page search-page">
      <div className="search-page-header">
        <button className="icon-btn icon-btn--small" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="search-box search-box--page"><SearchIcon size={18} /><input value={input} onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/search?q=${encodeURIComponent(input)}`) }} placeholder="搜索帖子、用户和话题" /></div>
      </div>
      <div className="tabs tabs--scroll">
        {tabs.map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {!q ? (
        <div className="big-empty"><SearchIcon size={52} strokeWidth={1.2} /><h2>搜索社区</h2><p>输入关键词，查找你感兴趣的人、话题和帖子。</p></div>
      ) : (
        <>
          <div className="search-summary">关于 “{q}” 的搜索结果</div>
          {tab === '用户' ? (
            users.length ? users.map((u) => {
              const following = state.following.includes(u.id)
              return (
                <div key={u.id} className="explore-user" onClick={() => navigate(`/profile/${u.handle}`)}>
                  <Avatar user={u} size={46} />
                  <div className="explore-user__info">
                    <div className="explore-user__name">{u.name} {u.verified && <VerifiedBadge size={15} />}</div>
                    <div className="muted">@{u.handle}</div>
                    <div className="explore-user__bio">{u.bio}</div>
                  </div>
                  <div className="explore-user__actions">
                    <button className="icon-btn icon-btn--small" title="发私信" onClick={(e) => { e.stopPropagation(); navigate('/messages'); setTimeout(() => window.dispatchEvent(new CustomEvent('open-dm', { detail: u.handle })), 50) }}><Mail size={18} /></button>
                    <button className={following ? 'follow-btn following' : 'follow-btn'} onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_FOLLOW', userId: u.id }); showToast(following ? '已取消关注' : '已关注') }}>{following ? '正在关注' : '关注'}</button>
                  </div>
                </div>
              )
            }) : <div className="empty-state">没有找到相关用户</div>
          ) : <TweetList tweets={list} emptyText={`没有找到与 “${q}” 相关的帖子`} />}
        </>
      )}
    </div>
  )
}
