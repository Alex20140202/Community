import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Heart, MessageCircle, Repeat2, Bookmark, Share2, MoreHorizontal, Eye,
  BarChart2, Trash2, Flag, VolumeX, UserX, Link2, Sparkles, Pencil, Pin, Languages,
} from 'lucide-react'
import type { Tweet } from '../../types'
import { useStore } from '../../store/store'
import { formatCount, formatTime, formatFullTime } from '../../utils/format'
import { showToast } from '../../utils/toast'
import Avatar from '../common/Avatar'
import VerifiedBadge from '../common/VerifiedBadge'
import RichText from '../common/RichText'
import Modal from '../common/Modal'
import ComposeBox from './ComposeBox'

interface Props {
  tweet: Tweet
  detailed?: boolean
  hideActions?: boolean
  showReplyContext?: boolean
}

function ActionButton({
  icon, count, active, color, label, onClick,
}: {
  icon: React.ReactNode; count?: number; active?: boolean; color: string; label: string; onClick: (e: React.MouseEvent) => void
}) {
  return (
    <button className={`tweet-action ${active ? 'is-active' : ''}`} style={{ '--action-color': color } as React.CSSProperties}
      onClick={onClick} aria-label={label} title={label}>
      <span className="tweet-action__icon">{icon}</span>
      {count !== undefined && count > 0 && <span className="tweet-action__count">{formatCount(count)}</span>}
    </button>
  )
}

function Poll({ tweet }: { tweet: Tweet }) {
  const { dispatch, state } = useStore()
  const poll = tweet.poll!
  const total = poll.options.reduce((s, o) => s + o.votes, 0)
  const ended = new Date(poll.endsAt).getTime() < Date.now()
  // A user can vote once per poll (tracked via a synthetic bookmark-free localStorage key)
  const votedKey = `poll-vote-${tweet.id}`
  const [voted, setVoted] = useState<number | null>(() => {
    const v = localStorage.getItem(votedKey)
    return v === null ? null : Number(v)
  })

  const vote = (e: React.MouseEvent, index: number) => {
    e.stopPropagation()
    if (voted !== null || ended) return
    dispatch({ type: 'VOTE_POLL', tweetId: tweet.id, optionIndex: index })
    localStorage.setItem(votedKey, String(index))
    setVoted(index)
  }

  return (
    <div className="poll" onClick={(e) => e.stopPropagation()}>
      {poll.options.map((option, i) => {
        const pct = total ? Math.round((option.votes / total) * 100) : 0
        const showResult = voted !== null || ended
        return (
          <button key={i} className={`poll-option ${showResult ? 'poll-option--result' : ''} ${voted === i ? 'poll-option--voted' : ''}`}
            onClick={(e) => vote(e, i)} disabled={showResult}>
            {showResult && <span className="poll-fill" style={{ width: `${pct}%` }} />}
            <span className="poll-label">
              <span>{option.text}</span>
              {showResult && <span className="poll-pct">{pct}%</span>}
            </span>
          </button>
        )
      })}
      <div className="poll-meta">{formatCount(total)} 票 · {ended ? '投票已结束' : '投票进行中'}</div>
    </div>
  )
}

function QuoteCard({ tweetId }: { tweetId: string }) {
  const { tweetById, userById } = useStore()
  const navigate = useNavigate()
  const tw = tweetById(tweetId)
  if (!tw) return null
  const author = userById(tw.authorId)
  return (
    <div className="quote-card" onClick={(e) => { e.stopPropagation(); navigate(`/status/${tw.id}`) }}>
      <div className="quote-card__head">
        <Avatar user={author} size={20} />
        <strong>{author?.name}</strong>
        {author?.verified && <VerifiedBadge size={15} />}
        <span className="muted">@{author?.handle} · {formatTime(tw.createdAt)}</span>
      </div>
      <div className="quote-card__text">{tw.text}</div>
      {tw.images.length > 0 && <img className="quote-card__image" src={tw.images[0]} alt="" />}
    </div>
  )
}

export default function Tweet({ tweet, detailed = false, hideActions = false, showReplyContext = true }: Props) {
  const { state, dispatch, userById, me } = useStore()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [translated, setTranslated] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const author = userById(tweet.authorId)
  const liked = tweet.likes.includes(state.currentUserId)
  const reposted = tweet.reposts.includes(state.currentUserId)
  const bookmarked = tweet.bookmarks.includes(state.currentUserId)
  const isMine = tweet.authorId === me?.id
  const repostAuthor = tweet.reposts.length ? userById(tweet.reposts[tweet.reposts.length - 1]) : null

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [menuOpen])

  const stop = (e: React.MouseEvent) => e.stopPropagation()
  const go = (path: string) => (e: React.MouseEvent) => { e.stopPropagation(); navigate(path) }
  const share = async (e: React.MouseEvent) => {
    e.stopPropagation()
    const url = `${location.origin}/status/${tweet.id}`
    try { await navigator.clipboard.writeText(url) } catch { /* ignore */ }
    showToast('链接已复制到剪贴板')
  }

  const replyTo = tweet.replyTo ? tweetByIdSafe(tweet.replyTo) : null
  function tweetByIdSafe(id: string) { return state.tweets.find((t) => t.id === id) }
  const replyAuthor = replyTo ? userById(replyTo.authorId) : null
  const community = state.communities.find((c) => c.id === tweet.communityId)

  return (
    <article className={`tweet ${detailed ? 'tweet--detailed' : ''}`} onClick={() => navigate(`/status/${tweet.id}`)}>
      {reposted && !detailed && (
        <div className="tweet-context"><Repeat2 size={15} /> <span>{repostAuthor?.name ?? '你'} 转帖了</span></div>
      )}
      <div className="tweet-main">
        <div className="tweet-avatar-col">
          <Avatar user={author} size={detailed ? 48 : 40} onClick={go(`/profile/${author?.handle}`)} />
        </div>
        <div className="tweet-content">
          <div className="tweet-head">
            <div className="tweet-identity">
              <button className="tweet-name" onClick={go(`/profile/${author?.handle}`)}>{author?.name}</button>
              {author?.verified && <VerifiedBadge size={17} />}
              {author?.premium && !author.verified && <Sparkles size={15} color="#1d9bf0" />}
              <button className="tweet-handle muted" onClick={go(`/profile/${author?.handle}`)}>@{author?.handle}</button>
              <span className="tweet-dot muted">·</span>
              <span className="tweet-time muted" title={formatFullTime(tweet.createdAt)}>{formatTime(tweet.createdAt)}</span>
              {tweet.editedAt && <span className="tweet-edited muted" title="已编辑">· 已编辑</span>}
            </div>
            <div className="tweet-menu-wrap" ref={menuRef}>
              <button className="icon-btn icon-btn--small" onClick={(e) => { stop(e); setMenuOpen(!menuOpen) }} aria-label="更多"><MoreHorizontal size={19} /></button>
              {menuOpen && (
                <div className="dropdown" onClick={stop}>
                  {isMine ? (
                    <>
                      <button onClick={() => { setEditOpen(true); setMenuOpen(false) }}><Pencil size={18} /> 编辑帖子</button>
                      <button onClick={() => { dispatch({ type: 'PIN_TWEET', tweetId: tweet.id }); showToast(state.pinnedTweetId === tweet.id ? '已取消置顶' : '已置顶到个人主页'); setMenuOpen(false) }}>
                        <Pin size={18} /> {state.pinnedTweetId === tweet.id ? '取消置顶' : '置顶帖子'}
                      </button>
                      <button onClick={() => { if (window.confirm('确定删除这条帖子吗？')) { dispatch({ type: 'DELETE_TWEET', tweetId: tweet.id }); showToast('帖子已删除') } setMenuOpen(false) }}>
                        <Trash2 size={18} /> 删除帖子
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => { setTranslated(!translated); setMenuOpen(false) }}><Languages size={18} /> {translated ? '显示原文' : '翻译帖子'}</button>
                      <button onClick={() => { dispatch({ type: 'TOGGLE_MUTE', userId: tweet.authorId }); showToast(state.muted.includes(tweet.authorId) ? '已取消静音' : `已静音 @${author?.handle}`); setMenuOpen(false) }}>
                        <VolumeX size={18} /> {state.muted.includes(tweet.authorId) ? '取消静音' : `静音 @${author?.handle}`}
                      </button>
                      <button onClick={() => { dispatch({ type: 'TOGGLE_BLOCK', userId: tweet.authorId }); showToast(state.blocked.includes(tweet.authorId) ? '已解除屏蔽' : `已屏蔽 @${author?.handle}`); setMenuOpen(false) }}>
                        <UserX size={18} /> {state.blocked.includes(tweet.authorId) ? '解除屏蔽' : `屏蔽 @${author?.handle}`}
                      </button>
                    </>
                  )}
                  <button onClick={() => { dispatch({ type: 'TOGGLE_BOOKMARK', tweetId: tweet.id }); showToast(bookmarked ? '已移除书签' : '已添加到书签'); setMenuOpen(false) }}>
                    <Bookmark size={18} /> {bookmarked ? '移除书签' : '添加书签'}
                  </button>
                  <button onClick={() => { navigator.clipboard?.writeText(`${location.origin}/status/${tweet.id}`); showToast('链接已复制'); setMenuOpen(false) }}>
                    <Link2 size={18} /> 复制帖子链接
                  </button>
                  {!isMine && <button onClick={() => { showToast('已提交举报'); setMenuOpen(false) }}><Flag size={18} /> 举报帖子</button>}
                </div>
              )}
            </div>
          </div>

          {showReplyContext && tweet.replyTo && replyAuthor && (
            <div className="reply-context">回复 <button onClick={go(`/profile/${replyAuthor.handle}`)}>@{replyAuthor.handle}</button></div>
          )}
          {community && (
            <div className="community-tag" onClick={(e) => { stop(e); navigate(`/community/${community.id}`) }}>
              <span className="community-tag__dot" style={{ background: '#1d9bf0' }} /> {community.name}
            </div>
          )}

          <div className="tweet-text"><RichText text={tweet.text} /></div>
          {translated && (
            <div className="translation-note" onClick={stop}>
              <Languages size={14} /> 机器翻译 · <span>{tweet.text}</span>
            </div>
          )}

          {tweet.images.length > 0 && (
            <div className={`tweet-images tweet-images--${Math.min(tweet.images.length, 4)}`} onClick={stop}>
              {tweet.images.map((src, i) => <img key={i} src={src} alt="帖子图片" loading="lazy" />)}
            </div>
          )}
          {tweet.poll && <Poll tweet={tweet} />}
          {tweet.quoteOf && <QuoteCard tweetId={tweet.quoteOf} />}

          {!hideActions && (
            <div className="tweet-actions" onClick={stop}>
              <ActionButton icon={<MessageCircle size={19} />} count={state.tweets.filter((t) => t.replyTo === tweet.id).length}
                color="#1d9bf0" label="回复" onClick={() => navigate(`/status/${tweet.id}`)} />
              <ActionButton icon={<Repeat2 size={19} />} count={tweet.reposts.length} active={reposted} color="#00ba7c"
                label="转帖" onClick={() => { dispatch({ type: 'TOGGLE_REPOST', tweetId: tweet.id }); showToast(reposted ? '已撤销转帖' : '已转帖') }} />
              <ActionButton icon={<Heart size={19} fill={liked ? 'currentColor' : 'none'} />} count={tweet.likes.length} active={liked}
                color="#f91880" label="喜欢" onClick={() => dispatch({ type: 'TOGGLE_LIKE', tweetId: tweet.id })} />
              <ActionButton icon={<BarChart2 size={19} />} count={tweet.views} color="#1d9bf0" label="查看次数" onClick={() => showToast(`${formatCount(tweet.views)} 次查看`)} />
              <div className="tweet-actions__end">
                <ActionButton icon={<Bookmark size={19} fill={bookmarked ? 'currentColor' : 'none'} />} active={bookmarked}
                  color="#1d9bf0" label="书签" onClick={() => { dispatch({ type: 'TOGGLE_BOOKMARK', tweetId: tweet.id }); showToast(bookmarked ? '已移除书签' : '已添加到书签') }} />
                <ActionButton icon={<Share2 size={19} />} color="#1d9bf0" label="分享" onClick={share} />
              </div>
            </div>
          )}
          {detailed && (
            <div className="tweet-detail-time">
              <Eye size={15} /> {formatCount(tweet.views)} 次查看 · <span>{formatFullTime(tweet.createdAt)}</span>
            </div>
          )}
        </div>
      </div>
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="编辑帖子" width={600}>
        <ComposeBox compact autoFocus editTweetId={tweet.id} initialText={tweet.text} initialImages={tweet.images} onPosted={() => setEditOpen(false)} />
      </Modal>
    </article>
  )
}
