import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { useStore } from '../store/store'
import ComposeBox from '../components/feed/ComposeBox'
import TweetList from '../components/feed/TweetList'
import { showToast } from '../utils/toast'

export default function Home() {
  const { state } = useStore()
  const [tab, setTab] = useState<'forYou' | 'following'>('forYou')
  const [visible, setVisible] = useState(12)

  const forYou = [...state.tweets].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
  const following = forYou.filter((t) =>
    state.following.includes(t.authorId) || t.authorId === state.currentUserId || t.replyTo === null && t.authorId === 'u6'
  )
  const list = tab === 'forYou' ? forYou : following

  return (
    <div className="page home-page">
      <div className="page-header">
        <div className="tabs">
          <button className={tab === 'forYou' ? 'active' : ''} onClick={() => setTab('forYou')}>为你推荐</button>
          <button className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>正在关注</button>
        </div>
        <button className="icon-btn icon-btn--small header-sparkle" onClick={() => showToast('已为你开启最佳时间线')}><Sparkles size={19} /></button>
      </div>
      <ComposeBox />
      <TweetList tweets={list.slice(0, visible)} />
      {visible < list.length && (
        <button className="load-more" onClick={() => setVisible((v) => v + 10)}>加载更多帖子</button>
      )}
    </div>
  )
}
