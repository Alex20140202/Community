import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle } from 'lucide-react'
import { useStore } from '../store/store'
import Tweet from '../components/feed/Tweet'
import ComposeBox from '../components/feed/ComposeBox'
import TweetList from '../components/feed/TweetList'

export default function Status() {
  const { id } = useParams<{ id: string }>()
  const { state } = useStore()
  const navigate = useNavigate()
  const tweet = state.tweets.find((t) => t.id === id)

  if (!tweet) return <div className="page"><div className="empty-state">找不到这条帖子</div></div>

  const chain: typeof state.tweets = []
  let parent = tweet.replyTo ? state.tweets.find((t) => t.id === tweet.replyTo) : null
  const seen = new Set([tweet.id])
  while (parent && !seen.has(parent.id)) { chain.unshift(parent); seen.add(parent.id); parent = parent.replyTo ? state.tweets.find((t) => t.id === parent!.replyTo) : null }

  const replies = state.tweets.filter((t) => t.replyTo === tweet.id)
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt))

  return (
    <div className="page status-page">
      <div className="status-header">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <h1>帖子</h1>
      </div>
      {chain.map((t) => <div key={t.id} className="status-parent"><Tweet tweet={t} /></div>)}
      <Tweet tweet={tweet} detailed />
      <div className="status-reply-box"><ComposeBox placeholder="发布你的回复" replyTo={tweet.id} autoFocus={false} compact /></div>
      {replies.length > 0 && (
        <>
          <div className="status-replies-head"><MessageCircle size={16} /> {replies.length} 条回复</div>
          <TweetList tweets={replies} />
        </>
      )}
    </div>
  )
}
