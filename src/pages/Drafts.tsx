import { useState } from 'react'
import { FilePenLine, Clock3, Send, Trash2, CalendarClock } from 'lucide-react'
import { useStore } from '../store/store'
import { formatTime, formatFullTime } from '../utils/format'
import { showToast } from '../utils/toast'
import Avatar from '../components/common/Avatar'

export default function Drafts() {
  const { state, dispatch, me } = useStore()
  const [tab, setTab] = useState<'drafts' | 'scheduled'>('drafts')

  return (
    <div className="page drafts-page">
      <div className="page-header page-header--stacked">
        <div className="page-title-row"><h1>草稿与定时</h1></div>
        <div className="tabs">
          <button className={tab === 'drafts' ? 'active' : ''} onClick={() => setTab('drafts')}>草稿 ({state.drafts.length})</button>
          <button className={tab === 'scheduled' ? 'active' : ''} onClick={() => setTab('scheduled')}>定时发布 ({(state.scheduledTweets ?? []).length})</button>
        </div>
      </div>

      {tab === 'drafts' ? (
        state.drafts.length ? state.drafts.map((draft) => (
          <div key={draft.id} className="draft-card">
            <div className="draft-card__head"><Avatar user={me} size={34} /><strong>{me?.name}</strong><span className="muted">· 草稿 · {formatTime(draft.createdAt)}</span></div>
            <div className="draft-card__text">{draft.text || '（仅包含图片）'}</div>
            {draft.images.length > 0 && <div className="draft-card__images">{draft.images.map((src, i) => <img key={i} src={src} alt="草稿图片" />)}</div>}
            <div className="draft-card__actions">
              <button className="primary-btn" onClick={() => {
                dispatch({ type: 'ADD_TWEET', text: draft.text, images: draft.images })
                dispatch({ type: 'DELETE_DRAFT', draftId: draft.id })
                showToast('草稿已发布')
              }}><Send size={16} /> 发布</button>
              <button className="outline-btn" onClick={() => { dispatch({ type: 'DELETE_DRAFT', draftId: draft.id }); showToast('草稿已删除') }}><Trash2 size={16} /> 删除</button>
            </div>
          </div>
        )) : (
          <div className="big-empty"><FilePenLine size={52} strokeWidth={1.2} /><h2>还没有草稿</h2><p>在发帖窗口点击保存草稿图标，即可在这里继续处理。</p></div>
        )
      ) : (
        (state.scheduledTweets ?? []).length ? (state.scheduledTweets ?? []).map((tweet) => (
          <div key={tweet.id} className="draft-card">
            <div className="draft-card__head"><Clock3 size={17} color="var(--accent)" /><strong>定时发布</strong><span className="muted">· {formatFullTime(tweet.scheduledAt!)}</span></div>
            <div className="draft-card__text">{tweet.text}</div>
            {tweet.images.length > 0 && <div className="draft-card__images">{tweet.images.map((src, i) => <img key={i} src={src} alt="定时帖子图片" />)}</div>}
            <div className="draft-card__actions">
              <button className="primary-btn" onClick={() => { dispatch({ type: 'PUBLISH_SCHEDULED', tweetId: tweet.id }); showToast('已立即发布') }}><Send size={16} /> 立即发布</button>
              <button className="outline-btn" onClick={() => { dispatch({ type: 'DELETE_SCHEDULED', tweetId: tweet.id }); showToast('已取消定时发布') }}><Trash2 size={16} /> 取消</button>
            </div>
          </div>
        )) : (
          <div className="big-empty"><CalendarClock size={52} strokeWidth={1.2} /><h2>没有定时发布的帖子</h2><p>在发帖窗口设置发布时间，帖子会自动出现在时间线上。</p></div>
        )
      )}
    </div>
  )
}
