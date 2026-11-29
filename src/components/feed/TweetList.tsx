import type { Tweet as TweetType } from '../../types'
import TweetItem from './Tweet'

interface Props {
  tweets: TweetType[]
  emptyText?: string
  detailed?: boolean
}

export default function TweetList({ tweets, emptyText = '这里还没有内容', detailed = false }: Props) {
  if (!tweets.length) return <div className="empty-state">{emptyText}</div>
  return (
    <div className="tweet-list">
      {tweets.map((tweet) => <TweetItem key={tweet.id} tweet={tweet} detailed={detailed} />)}
    </div>
  )
}
