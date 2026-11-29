import { Bookmark, Settings2 } from 'lucide-react'
import { useStore } from '../store/store'
import TweetList from '../components/feed/TweetList'
import { showToast } from '../utils/toast'

export default function Bookmarks() {
  const { state, me } = useStore()
  const tweets = state.tweets.filter((t) => t.bookmarks.includes(me?.id ?? ''))

  return (
    <div className="page bookmarks-page">
      <div className="page-header page-header--stacked">
        <div className="page-title-row">
          <div><div className="muted small">@{me?.handle}</div><h1>书签</h1></div>
          <button className="icon-btn icon-btn--small" onClick={() => showToast('书签设置即将上线')}><Settings2 size={19} /></button>
        </div>
      </div>
      {tweets.length === 0 ? (
        <div className="big-empty">
          <Bookmark size={54} strokeWidth={1.2} />
          <h2>保存帖子，方便稍后查看</h2>
          <p>点击帖子上的书签图标，把感兴趣的帖子收藏到这里。</p>
        </div>
      ) : <TweetList tweets={tweets} />}
    </div>
  )
}
