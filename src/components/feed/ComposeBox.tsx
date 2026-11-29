import { useEffect, useRef, useState } from 'react'
import {
  Image as ImageIcon, Smile, BarChart2, CalendarDays, MapPin, Globe2, X, Send,
  Save, Clock3, Pencil, Check,
} from 'lucide-react'
import { useStore } from '../../store/store'
import { showToast } from '../../utils/toast'
import Avatar from '../common/Avatar'

const EMOJIS = ['😀','😂','🥹','😍','🤔','😎','🔥','❤️','👍','🎉','🚀','💯','✨','👀','🙏','💡','☕','📷','🌙','🎨']

interface Props {
  placeholder?: string
  replyTo?: string | null
  quoteOf?: string | null
  communityId?: string
  autoFocus?: boolean
  onPosted?: () => void
  compact?: boolean
  editTweetId?: string
  initialText?: string
  initialImages?: string[]
  onDraftChange?: (value: { text: string; images: string[] }) => void
}

const minSchedule = () => new Date(Date.now() + 60000).toISOString().slice(0, 16)

export default function ComposeBox({
  placeholder = '有什么新鲜事？', replyTo = null, quoteOf = null,
  communityId, autoFocus = false, onPosted, compact = false,
  editTweetId, initialText = '', initialImages = [], onDraftChange,
}: Props) {
  const { dispatch, me, state, userById } = useStore()
  const [text, setText] = useState(initialText)
  const [images, setImages] = useState<string[]>(initialImages)
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [pollOpen, setPollOpen] = useState(false)
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [pollDays, setPollDays] = useState(1)
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [scheduledAt, setScheduledAt] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const limit = 280
  const remaining = limit - text.length
  const pct = Math.min(100, (text.length / limit) * 100)

  useEffect(() => { if (autoFocus) textareaRef.current?.focus() }, [autoFocus])
  useEffect(() => {
    const el = textareaRef.current
    if (el) { el.style.height = 'auto'; el.style.height = `${Math.max(el.scrollHeight, compact ? 56 : 72)}px` }
  }, [text, compact])
  useEffect(() => { onDraftChange?.({ text, images }) }, [text, images, onDraftChange])

  const replyTweet = replyTo ? state.tweets.find((t) => t.id === replyTo) : null
  const replyAuthor = replyTweet ? userById(replyTweet.authorId) ?? undefined : undefined

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - images.length)
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => setImages((prev) => [...prev, String(reader.result)].slice(0, 4))
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const reset = () => {
    setText(''); setImages([]); setPollOpen(false); setPollOptions(['', ''])
    setEmojiOpen(false); setScheduleOpen(false); setScheduledAt(null)
  }

  const submit = () => {
    if (!text.trim() && images.length === 0) return
    if (editTweetId) {
      dispatch({ type: 'EDIT_TWEET', tweetId: editTweetId, text: text.trim() })
      showToast('帖子已更新')
    } else {
      dispatch({
        type: 'ADD_TWEET', text: text.trim(), images, replyTo, quoteOf, communityId,
        poll: pollOpen ? { options: pollOptions, days: pollDays } : undefined,
        scheduledAt,
      })
      showToast(scheduledAt ? '已加入定时发布队列' : replyTo ? '回复已发送' : quoteOf ? '引用帖子已发布' : '帖子已发布')
    }
    reset()
    onPosted?.()
  }

  const saveDraft = () => {
    if (!text.trim() && !images.length) { showToast('没有可保存的内容'); return }
    dispatch({ type: 'SAVE_DRAFT', text, images })
    reset()
    showToast('草稿已保存')
  }

  return (
    <div className={`compose ${compact ? 'compose--compact' : ''}`}>
      {replyTo && replyAuthor && <div className="compose-reply-context">回复 <span>@{replyAuthor.handle}</span></div>}
      {editTweetId && <div className="compose-reply-context"><Pencil size={13} /> 正在编辑帖子</div>}
      <div className="compose-row">
        <div className="compose-avatar"><Avatar user={me} size={44} /></div>
        <div className="compose-main">
          <button className="audience-pill"><Globe2 size={14} /> {communityId ? '发布到社区' : '所有人都可以回复'} <span className="caret">▾</span></button>
          <textarea
            ref={textareaRef} value={text} onChange={(e) => setText(e.target.value)}
            placeholder={placeholder} rows={1}
            onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit() }}
          />
          {replyTweet && (
            <div className="compose-quote">
              <div className="compose-quote__head"><Avatar user={replyAuthor} size={18} /><strong>{replyAuthor?.name}</strong> <span className="muted">@{replyAuthor?.handle}</span></div>
              <div className="compose-quote__text">{replyTweet.text}</div>
            </div>
          )}
          {quoteOf && !editTweetId && <div className="compose-quote-label">引用帖子 <button onClick={() => showToast('已移除引用')}><X size={14} /></button></div>}
          {images.length > 0 && (
            <div className={`compose-images compose-images--${Math.min(images.length, 4)}`}>
              {images.map((src, i) => (
                <div key={i} className="compose-image">
                  <img src={src} alt="附件" />
                  <button onClick={() => setImages(images.filter((_, j) => j !== i))} aria-label="移除图片"><X size={16} /></button>
                </div>
              ))}
            </div>
          )}
          {pollOpen && !editTweetId && (
            <div className="poll-composer">
              {pollOptions.map((opt, i) => (
                <div key={i} className="poll-composer__row">
                  <input value={opt} maxLength={50} placeholder={`选项 ${i + 1}`}
                    onChange={(e) => setPollOptions(pollOptions.map((o, j) => j === i ? e.target.value : o))} />
                  {pollOptions.length > 2 && <button onClick={() => setPollOptions(pollOptions.filter((_, j) => j !== i))}><X size={16} /></button>}
                </div>
              ))}
              {pollOptions.length < 4 && <button className="poll-add" onClick={() => setPollOptions([...pollOptions, ''])}>+ 添加选项</button>}
              <div className="poll-composer__footer">
                <span className="muted small">最多 4 个选项</span>
                <select value={pollDays} onChange={(e) => setPollDays(Number(e.target.value))}>
                  <option value={1}>1 天</option><option value={3}>3 天</option><option value={7}>7 天</option>
                </select>
              </div>
            </div>
          )}
          {scheduleOpen && !editTweetId && (
            <div className="schedule-composer">
              <Clock3 size={16} />
              <input type="datetime-local" min={minSchedule()} value={scheduledAt ?? minSchedule()}
                onChange={(e) => setScheduledAt(e.target.value)} />
              <button onClick={() => { setScheduledAt(null); setScheduleOpen(false) }}><X size={16} /></button>
            </div>
          )}
          {scheduledAt && <div className="scheduled-chip"><Clock3 size={14} /> 定时发布：{scheduledAt.replace('T', ' ')} <button onClick={() => setScheduledAt(null)}><X size={13} /></button></div>}
          {emojiOpen && (
            <div className="emoji-picker">
              {EMOJIS.map((emoji) => <button key={emoji} onClick={() => { setText(text + emoji); setEmojiOpen(false); textareaRef.current?.focus() }}>{emoji}</button>)}
            </div>
          )}
          <div className="compose-toolbar">
            <div className="compose-tools">
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
              <button className="tool-btn" title="添加图片" onClick={() => fileRef.current?.click()}><ImageIcon size={19} /></button>
              <button className={`tool-btn ${pollOpen ? 'active' : ''}`} title="添加投票" disabled={!!editTweetId} onClick={() => setPollOpen(!pollOpen)}><BarChart2 size={19} /></button>
              <button className={`tool-btn ${emojiOpen ? 'active' : ''}`} title="表情" onClick={() => setEmojiOpen(!emojiOpen)}><Smile size={19} /></button>
              <button className={`tool-btn ${scheduleOpen ? 'active' : ''}`} title="定时发布" disabled={!!editTweetId} onClick={() => setScheduleOpen(!scheduleOpen)}><CalendarDays size={19} /></button>
              <button className="tool-btn" title="添加位置" onClick={() => showToast('位置功能即将上线')}><MapPin size={19} /></button>
              {!compact && <button className="tool-btn" title="保存草稿" disabled={!!editTweetId} onClick={saveDraft}><Save size={18} /></button>}
            </div>
            <div className="compose-submit">
              {text.length > 0 && (
                <div className="char-ring" style={{ '--pct': `${pct}%`, '--ring-color': remaining < 0 ? '#f4212e' : remaining < 20 ? '#ffd400' : '#1d9bf0' } as React.CSSProperties}>
                  <span className={remaining < 0 ? 'danger' : ''}>{remaining}</span>
                </div>
              )}
              {text.length > 0 && remaining >= 0 && !editTweetId && <button className="icon-btn" title="存为草稿" onClick={saveDraft}><Save size={17} /></button>}
              {text.length > 0 && remaining >= 0 && !scheduledAt && <button className="icon-btn" title="添加线程" onClick={() => showToast('线程功能即将上线')}><Send size={17} /></button>}
              <button className="primary-btn" disabled={(!text.trim() && images.length === 0) || remaining < 0 || (pollOpen && pollOptions.filter(Boolean).length < 2)}
                onClick={submit}>
                {editTweetId ? <><Check size={16} /> 保存修改</> : scheduledAt ? '定时发布' : replyTo ? '回复' : '发帖'}
              </button>
            </div>
          </div>
          {text.length > 0 && remaining < 20 && remaining >= 0 && <div className="char-hint">还可以输入 {remaining} 个字符</div>}
        </div>
      </div>
    </div>
  )
}
