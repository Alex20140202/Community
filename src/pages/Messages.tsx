import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Search, MoreHorizontal, Send, Smile, ArrowLeft, Settings2, Pin, Trash2,
  Copy, CornerUpLeft, ImagePlus, X, CheckCheck, Check, SquarePen, BellOff,
} from 'lucide-react'
import { useStore } from '../store/store'
import { formatClock, formatTime } from '../utils/format'
import Avatar from '../components/common/Avatar'
import VerifiedBadge from '../components/common/VerifiedBadge'
import Modal from '../components/common/Modal'
import { showToast } from '../utils/toast'

const EMOJIS = ['👍','❤️','😂','🎉','🙏','😮','🔥','😢','💯','✨','👀','🤝']

export default function Messages() {
  const { state, dispatch, userById, me, unreadMessages } = useStore()
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [chatQuery, setChatQuery] = useState('')
  const [chatSearchOpen, setChatSearchOpen] = useState(false)
  const [showRequests, setShowRequests] = useState(false)
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [newChatQuery, setNewChatQuery] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [images, setImages] = useState<string[]>([])
  const [typing, setTyping] = useState(false)
  const [unreadBoundary, setUnreadBoundary] = useState<string | null>(null)
  const [menuMessageId, setMenuMessageId] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const conversations = useMemo(() => [...state.conversations].sort((a, b) => {
    if (!!a.pinned !== !!b.pinned) return a.pinned ? -1 : 1
    return +new Date(b.updatedAt) - +new Date(a.updatedAt)
  }), [state.conversations])

  const active = state.conversations.find((c) => c.id === activeId)
  const other = active ? userById(active.participantIds.find((id) => id !== me?.id) ?? '') : null

  const thread = useMemo(() => state.messages
    .filter((m) => active && active.participantIds.includes(m.senderId) && active.participantIds.includes(m.receiverId))
    .sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)),
    [state.messages, active]
  )

  const visibleThread = chatQuery.trim()
    ? thread.filter((m) => m.text.toLowerCase().includes(chatQuery.trim().toLowerCase()))
    : thread

  const unreadCount = (convId: string) => {
    const conv = state.conversations.find((c) => c.id === convId)
    return state.messages.filter((m) => m.receiverId === me?.id && m.senderId !== me?.id && conv?.participantIds.includes(m.senderId) && !m.read).length
  }

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [thread.length, activeId])

  useEffect(() => {
    if (!activeId) return
    const firstUnread = state.messages.find((m) => m.receiverId === me?.id && !m.read &&
      state.conversations.find((c) => c.id === activeId)?.participantIds.includes(m.senderId))
    setUnreadBoundary(firstUnread?.id ?? null)
    dispatch({ type: 'MARK_CONVERSATION_READ', conversationId: activeId })
    setTyping(true)
    const timer = setTimeout(() => setTyping(false), 1500)
    return () => clearTimeout(timer)
  }, [activeId, dispatch])

  useEffect(() => {
    const open = (e: Event) => {
      const value = (e as CustomEvent<string>).detail
      const user = state.users.find((u) => u.handle === value || u.id === value)
      if (!user || user.id === me?.id) return
      const existing = state.conversations.find((c) => c.participantIds.length === 2 && c.participantIds.includes(me?.id ?? '') && c.participantIds.includes(user.id))
      if (existing) setActiveId(existing.id)
      else {
        const id = `conv${Math.random().toString(36).slice(2, 10)}`
        dispatch({ type: 'CREATE_CONVERSATION', conversationId: id, userId: user.id })
        setActiveId(id)
      }
      setNewChatOpen(false)
      setChatQuery(''); setChatSearchOpen(false)
    }
    window.addEventListener('open-dm', open)
    return () => window.removeEventListener('open-dm', open)
  }, [state.users, state.conversations, dispatch, me])

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, 4 - images.length)
    files.forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => setImages((prev) => [...prev, String(reader.result)].slice(0, 4))
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const send = () => {
    if ((!draft.trim() && !images.length) || !other) return
    dispatch({ type: 'SEND_MESSAGE', receiverId: other.id, text: draft.trim(), images, replyTo: replyTo ?? undefined })
    setDraft(''); setImages([]); setReplyTo(null); setEmojiOpen(false); setMenuMessageId(null)
    setUnreadBoundary(null)
    setTyping(true)
    setTimeout(() => setTyping(false), 1800)
  }

  const filteredConversations = conversations.filter((c) => {
    const o = userById(c.participantIds.find((id) => id !== me?.id) ?? '')
    if (!o) return false
    if (showRequests && state.following.includes(o.id)) return false
    if (!query.trim()) return true
    return o.name.includes(query) || o.handle.includes(query)
  })

  const candidateUsers = state.users.filter((u) => u.id !== me?.id && (
    !newChatQuery.trim() || u.name.includes(newChatQuery) || u.handle.includes(newChatQuery)
  ))

  return (
    <div className="page messages-page">
      <div className="messages-header">
        <h1>私信 {unreadMessages > 0 && <span className="header-dot">{unreadMessages}</span>}</h1>
        <div className="messages-header__actions">
          <button className="icon-btn icon-btn--small" title="发起新对话" onClick={() => setNewChatOpen(true)}><SquarePen size={19} /></button>
          <button className="icon-btn icon-btn--small" title="私信设置" onClick={() => showToast('私信设置即将上线')}><Settings2 size={19} /></button>
        </div>
      </div>

      <div className="messages-body">
        <div className={`conversation-list ${activeId ? 'hidden-mobile' : ''}`}>
          <div className="conversation-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索私信" /></div>
          <button className={`conversation-request-banner ${showRequests ? 'active' : ''}`} onClick={() => setShowRequests(!showRequests)}>
            <BellOff size={15} /> 私信请求 <span className="muted">· 来自未关注的人</span>
            {showRequests && <Check size={15} className="request-check" />}
          </button>
          {filteredConversations.map((c) => {
            const o = userById(c.participantIds.find((id) => id !== me?.id) ?? '')
            const convMsgs = state.messages.filter((m) => c.participantIds.includes(m.senderId) && c.participantIds.includes(m.receiverId))
            const last = convMsgs[convMsgs.length - 1]
            const unread = unreadCount(c.id)
            return (
              <button key={c.id} className={`conversation-row ${activeId === c.id ? 'active' : ''}`} onClick={() => setActiveId(c.id)}>
                <div className="conversation-avatar">
                  <Avatar user={o} size={44} />
                  <span className="online-dot" />
                </div>
                <div className="conversation-row__body">
                  <div className="conversation-row__top">
                    {c.pinned && <Pin size={12} fill="currentColor" />}
                    <strong>{o?.name}</strong>
                    {o?.verified && <VerifiedBadge size={14} />}
                    <span className="muted">@{o?.handle}</span>
                    <span className="conversation-time muted">{formatTime(c.updatedAt)}</span>
                  </div>
                  <div className="conversation-row__preview">
                    {last ? <>{last.senderId === me?.id && <span className="muted">你: </span>}{last.text || '[图片]'}</> : '开始对话吧'}
                  </div>
                </div>
                {unread > 0 && <span className="unread-badge">{unread}</span>}
              </button>
            )
          })}
          {!filteredConversations.length && <div className="empty-state">没有找到对话</div>}
          <button className="new-conversation-btn" onClick={() => setNewChatOpen(true)}>＋ 发起新对话</button>
        </div>

        <div className={`chat-pane ${activeId ? 'visible-mobile' : ''}`}>
          {!active || !other ? (
            <div className="chat-empty">
              <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor" opacity="0.12"><path d="M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01z" /></svg>
              <h2>欢迎使用私信！</h2>
              <p>在这里与你关注的人私下交流。从左侧选择对话，或发起一个新对话。</p>
              <button className="primary-btn" onClick={() => setNewChatOpen(true)}><SquarePen size={17} /> 发送新消息</button>
            </div>
          ) : (
            <>
              <div className="chat-header">
                <button className="icon-btn icon-btn--small back-btn" onClick={() => setActiveId(null)}><ArrowLeft size={20} /></button>
                <div className="chat-header__avatar"><Avatar user={other} size={36} /><span className="online-dot" /></div>
                <button className="chat-header__identity" onClick={() => showToast(`查看 ${other.name} 的资料`)}>
                  <strong>{other.name} {other.verified && <VerifiedBadge size={14} />}</strong>
                  <span className="muted">@{other.handle} · {state.following.includes(other.id) ? '在线' : '最近活跃'}</span>
                </button>
                <div style={{ flex: 1 }} />
                <button className={`icon-btn icon-btn--small ${chatSearchOpen ? 'active' : ''}`} title="在对话中搜索" onClick={() => { setChatSearchOpen(!chatSearchOpen); setChatQuery('') }}><Search size={18} /></button>
                <button className={`icon-btn icon-btn--small ${active.pinned ? 'active' : ''}`} title={active.pinned ? '取消置顶对话' : '置顶对话'} onClick={() => { dispatch({ type: 'PIN_CONVERSATION', conversationId: active.id }); showToast(active.pinned ? '已取消置顶' : '对话已置顶') }}><Pin size={18} fill={active.pinned ? 'currentColor' : 'none'} /></button>
                <button className="icon-btn icon-btn--small" title="删除对话" onClick={() => { if (window.confirm(`删除与 ${other.name} 的整个对话？`)) { dispatch({ type: 'DELETE_CONVERSATION', conversationId: active.id }); setActiveId(null); showToast('对话已删除') } }}><Trash2 size={18} /></button>
              </div>

              {chatSearchOpen && (
                <div className="chat-search-bar">
                  <Search size={16} />
                  <input value={chatQuery} onChange={(e) => setChatQuery(e.target.value)} placeholder="在此对话中搜索…" autoFocus />
                  {chatQuery && <span className="muted small">{visibleThread.length} 条结果</span>}
                  <button onClick={() => setChatQuery('')}><X size={16} /></button>
                </div>
              )}

              <div className="chat-messages" onClick={() => setMenuMessageId(null)}>
                <div className="chat-start-note">这是你和 @{other.handle} 对话的开始</div>
                {visibleThread.map((m) => {
                  const mine = m.senderId === me?.id
                  const quoted = m.replyTo ? thread.find((x) => x.id === m.replyTo) : null
                  const quotedAuthor = quoted ? userById(quoted.senderId) : null
                  const read = mine && (m.read || thread.some((x) => x.senderId === other.id && new Date(x.createdAt) > new Date(m.createdAt)))
                  return (
                    <div key={m.id}>
                      {unreadBoundary === m.id && <div className="unread-divider"><span>以下为新消息</span></div>}
                      <div className={`bubble-row ${mine ? 'bubble-row--mine' : ''}`}>
                        {!mine && <Avatar user={other} size={28} />}
                        <div className={`bubble ${mine ? 'bubble--mine' : ''}`}>
                          {quoted && <div className="bubble-quote"><strong>{quotedAuthor?.name}</strong><span>{quoted.text}</span></div>}
                          {m.images && m.images.length > 0 && (
                            <div className={`bubble-images bubble-images--${Math.min(m.images.length, 4)}`}>
                              {m.images.map((src, i) => <img key={i} src={src} alt="私信图片" />)}
                            </div>
                          )}
                          {m.text && <div className="bubble-text">{m.text}</div>}
                          <div className="bubble-meta">
                            <span className="bubble-time">{formatClock(m.createdAt)}</span>
                            {mine && <span className="bubble-read">{read ? <><CheckCheck size={13} /> 已读</> : <><Check size={13} /> 已送达</>}</span>}
                          </div>
                          {!!m.reactions?.length && (
                            <div className="bubble-reactions">
                              {m.reactions.map((r, i) => (
                                <button key={i} className={r.by === me?.id ? 'mine' : ''} onClick={(e) => { e.stopPropagation(); dispatch({ type: 'REACT_MESSAGE', messageId: m.id, emoji: r.emoji }) }}>
                                  {r.emoji} <span>{r.by === me?.id ? '你' : userById(r.by)?.name.slice(0, 1)}</span>
                                </button>
                              ))}
                            </div>
                          )}
                          <div className="bubble-actions" onClick={(e) => e.stopPropagation()}>
                            {['👍','❤️','😂'].map((emoji) => (
                              <button key={emoji} title={`回应 ${emoji}`} onClick={() => { dispatch({ type: 'REACT_MESSAGE', messageId: m.id, emoji }); setMenuMessageId(null) }}>{emoji}</button>
                            ))}
                            <button title="引用回复" onClick={() => { setReplyTo(m.id); showToast('已引用这条消息') }}><CornerUpLeft size={15} /></button>
                            <button title="复制内容" onClick={() => { navigator.clipboard?.writeText(m.text); showToast('已复制消息内容') }}><Copy size={15} /></button>
                            {mine && <button title="删除消息" onClick={() => { dispatch({ type: 'DELETE_MESSAGE', messageId: m.id }); showToast('消息已删除') }}><Trash2 size={15} /></button>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {typing && (
                  <div className="typing-indicator"><Avatar user={other} size={24} /><span className="typing-dots"><i /><i /><i /></span> 正在输入…</div>
                )}
                <div ref={bottomRef} />
              </div>

              <div className="chat-compose-wrap">
                {replyTo && (
                  <div className="chat-reply-bar">
                    <CornerUpLeft size={15} /> 回复 <span>{thread.find((m) => m.id === replyTo)?.text.slice(0, 40)}</span>
                    <button onClick={() => setReplyTo(null)}><X size={15} /></button>
                  </div>
                )}
                {images.length > 0 && (
                  <div className="chat-attachments">
                    {images.map((src, i) => (
                      <div key={i} className="chat-attachment"><img src={src} alt="附件" /><button onClick={() => setImages(images.filter((_, j) => j !== i))}><X size={14} /></button></div>
                    ))}
                  </div>
                )}
                {emojiOpen && (
                  <div className="emoji-picker emoji-picker--chat">
                    {EMOJIS.map((emoji) => <button key={emoji} onClick={() => { setDraft(draft + emoji); setEmojiOpen(false) }}>{emoji}</button>)}
                  </div>
                )}
                <div className="chat-compose">
                  <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
                  <button className="tool-btn" title="添加图片" onClick={() => fileRef.current?.click()}><ImagePlus size={20} /></button>
                  <button className={`tool-btn ${emojiOpen ? 'active' : ''}`} title="表情" onClick={() => setEmojiOpen(!emojiOpen)}><Smile size={20} /></button>
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="开始新消息…" rows={1}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
                  <button className="send-btn" disabled={!draft.trim() && !images.length} onClick={send}><Send size={19} /></button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <Modal open={newChatOpen} onClose={() => setNewChatOpen(false)} title="新消息" width={520}>
        <div className="new-chat-search"><Search size={17} /><input value={newChatQuery} onChange={(e) => setNewChatQuery(e.target.value)} placeholder="搜索用户" autoFocus /></div>
        <div className="new-chat-list">
          {candidateUsers.map((u) => (
            <button key={u.id} className="new-chat-row" onClick={() => window.dispatchEvent(new CustomEvent('open-dm', { detail: u.handle }))}>
              <div className="conversation-avatar"><Avatar user={u} size={40} /><span className="online-dot" /></div>
              <div><strong>{u.name} {u.verified && <VerifiedBadge size={14} />}</strong><div className="muted">@{u.handle}</div></div>
            </button>
          ))}
          {!candidateUsers.length && <div className="empty-state">没有找到用户</div>}
        </div>
      </Modal>
    </div>
  )
}
