import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import type { AppState, Tweet, Message, Draft } from '../types'
import { seedState } from '../data/seed'
import { makeAvatar, makeBanner } from '../utils/visuals'

const STORAGE_KEY = 'star-community-state-v4'

type Action =
  | { type: 'TOGGLE_LIKE'; tweetId: string }
  | { type: 'TOGGLE_REPOST'; tweetId: string }
  | { type: 'TOGGLE_BOOKMARK'; tweetId: string }
  | {
      type: 'ADD_TWEET'; text: string; images: string[]
      replyTo?: string | null; quoteOf?: string | null; communityId?: string
      poll?: { options: string[]; days: number }; scheduledAt?: string | null
    }
  | { type: 'EDIT_TWEET'; tweetId: string; text: string }
  | { type: 'DELETE_TWEET'; tweetId: string }
  | { type: 'PIN_TWEET'; tweetId: string | null }
  | { type: 'TOGGLE_FOLLOW'; userId: string }
  | { type: 'TOGGLE_MUTE'; userId: string }
  | { type: 'TOGGLE_BLOCK'; userId: string }
  | { type: 'TOGGLE_TOPIC'; topic: string }
  | { type: 'TOGGLE_JOIN'; communityId: string }
  | { type: 'VOTE_POLL'; tweetId: string; optionIndex: number }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'SEND_MESSAGE'; receiverId: string; text: string; images?: string[]; replyTo?: string }
  | { type: 'CREATE_CONVERSATION'; conversationId: string; userId: string }
  | { type: 'MARK_CONVERSATION_READ'; conversationId: string }
  | { type: 'REACT_MESSAGE'; messageId: string; emoji: string }
  | { type: 'DELETE_MESSAGE'; messageId: string }
  | { type: 'PIN_CONVERSATION'; conversationId: string }
  | { type: 'DELETE_CONVERSATION'; conversationId: string }
  | { type: 'TOGGLE_THEME' }
  | { type: 'SAVE_DRAFT'; text: string; images: string[] }
  | { type: 'DELETE_DRAFT'; draftId: string }
  | { type: 'PUBLISH_SCHEDULED'; tweetId: string }
  | { type: 'DELETE_SCHEDULED'; tweetId: string }
  | { type: 'PUBLISH_DUE' }
  | { type: 'UPDATE_PROFILE'; patch: Partial<AppState['users'][number]> }
  | { type: 'ADD_COMMUNITY'; name: string; description: string }
  | { type: 'RESET' }

const uid = () => Math.random().toString(36).slice(2, 10)

function reducer(state: AppState, action: Action): AppState {
  const me = state.currentUserId
  const mapTweet = (id: string, fn: (t: Tweet) => Tweet) =>
    state.tweets.map((t) => (t.id === id ? fn(t) : t))

  switch (action.type) {
    case 'TOGGLE_LIKE':
      return { ...state, tweets: mapTweet(action.tweetId, (t) => ({
        ...t, likes: t.likes.includes(me) ? t.likes.filter((x) => x !== me) : [...t.likes, me],
      })) }
    case 'TOGGLE_REPOST':
      return { ...state, tweets: mapTweet(action.tweetId, (t) => ({
        ...t, reposts: t.reposts.includes(me) ? t.reposts.filter((x) => x !== me) : [...t.reposts, me],
      })) }
    case 'TOGGLE_BOOKMARK':
      return { ...state, tweets: mapTweet(action.tweetId, (t) => ({
        ...t, bookmarks: t.bookmarks.includes(me) ? t.bookmarks.filter((x) => x !== me) : [...t.bookmarks, me],
      })) }
    case 'ADD_TWEET': {
      const tweet: Tweet = {
        id: `t${uid()}`,
        authorId: me,
        text: action.text,
        images: action.images,
        createdAt: new Date().toISOString(),
        replyTo: action.replyTo ?? null,
        quoteOf: action.quoteOf ?? null,
        communityId: action.communityId,
        likes: [], reposts: [], bookmarks: [], views: 1,
        poll: action.poll ? {
          options: action.poll.options.filter((o) => o.trim()).map((text) => ({ text: text.trim(), votes: 0 })),
          endsAt: new Date(Date.now() + action.poll.days * 86400000).toISOString(),
        } : undefined,
        scheduledAt: action.scheduledAt ?? undefined,
      }
      if (action.scheduledAt) {
        return { ...state, scheduledTweets: [...(state.scheduledTweets ?? []), tweet] }
      }
      const notifications: AppState['notifications'] = action.replyTo
        ? [{ id: `n${uid()}`, type: 'reply', actorId: me, tweetId: tweet.id, text: action.text, createdAt: tweet.createdAt, read: true }, ...state.notifications]
        : state.notifications
      return { ...state, tweets: [tweet, ...state.tweets], notifications }
    }
    case 'EDIT_TWEET':
      return { ...state, tweets: mapTweet(action.tweetId, (t) => ({ ...t, text: action.text, editedAt: new Date().toISOString() })) }
    case 'DELETE_TWEET':
      return {
        ...state,
        tweets: state.tweets.filter((t) => t.id !== action.tweetId),
        pinnedTweetId: state.pinnedTweetId === action.tweetId ? null : state.pinnedTweetId,
      }
    case 'PIN_TWEET':
      return { ...state, pinnedTweetId: state.pinnedTweetId === action.tweetId ? null : action.tweetId }
    case 'TOGGLE_FOLLOW':
      return {
        ...state,
        following: state.following.includes(action.userId)
          ? state.following.filter((x) => x !== action.userId)
          : [...state.following, action.userId],
      }
    case 'TOGGLE_MUTE':
      return {
        ...state,
        muted: state.muted.includes(action.userId)
          ? state.muted.filter((x) => x !== action.userId)
          : [...state.muted, action.userId],
      }
    case 'TOGGLE_BLOCK':
      return {
        ...state,
        blocked: state.blocked.includes(action.userId)
          ? state.blocked.filter((x) => x !== action.userId)
          : [...state.blocked, action.userId],
        following: state.blocked.includes(action.userId)
          ? state.following
          : state.following.filter((x) => x !== action.userId),
      }
    case 'TOGGLE_TOPIC':
      return {
        ...state,
        followedTopics: state.followedTopics.includes(action.topic)
          ? state.followedTopics.filter((x) => x !== action.topic)
          : [...state.followedTopics, action.topic],
      }
    case 'TOGGLE_JOIN':
      return {
        ...state,
        joinedCommunities: state.joinedCommunities.includes(action.communityId)
          ? state.joinedCommunities.filter((x) => x !== action.communityId)
          : [...state.joinedCommunities, action.communityId],
      }
    case 'VOTE_POLL':
      return {
        ...state,
        tweets: mapTweet(action.tweetId, (t) => {
          if (!t.poll) return t
          return { ...t, poll: { ...t.poll, options: t.poll.options.map((o, i) => i === action.optionIndex ? { ...o, votes: o.votes + 1 } : o) } }
        }),
      }
    case 'MARK_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map((n) => ({ ...n, read: true })) }
    case 'SEND_MESSAGE': {
      let conv = state.conversations.find(
        (c) => c.participantIds.length === 2 && c.participantIds.includes(me) && c.participantIds.includes(action.receiverId)
      )
      if (!conv) conv = { id: `conv${uid()}`, participantIds: [me, action.receiverId], updatedAt: new Date().toISOString() }
      const message: Message = {
        id: `m${uid()}`, senderId: me, receiverId: action.receiverId,
        text: action.text, createdAt: new Date().toISOString(), read: false,
        images: action.images, replyTo: action.replyTo,
      }
      return {
        ...state,
        messages: [...state.messages, message],
        conversations: [{ ...conv, updatedAt: message.createdAt }, ...state.conversations.filter((c) => c.id !== conv!.id)],
      }
    }
    case 'CREATE_CONVERSATION': {
      if (state.conversations.some((c) => c.participantIds.length === 2 && c.participantIds.includes(me) && c.participantIds.includes(action.userId))) return state
      return {
        ...state,
        conversations: [{
          id: action.conversationId, participantIds: [me, action.userId],
          updatedAt: new Date().toISOString(),
        }, ...state.conversations],
      }
    }
    case 'MARK_CONVERSATION_READ': {
      const at = new Date().toISOString()
      return {
        ...state,
        conversations: state.conversations.map((c) => c.id === action.conversationId ? { ...c, lastReadAt: at } : c),
        messages: state.messages.map((m) =>
          m.receiverId === me &&
          state.conversations.find((c) => c.id === action.conversationId)?.participantIds.includes(m.senderId)
            ? { ...m, read: true } : m
        ),
      }
    }
    case 'REACT_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m) => {
          if (m.id !== action.messageId) return m
          const reactions = [...(m.reactions ?? [])]
          const idx = reactions.findIndex((r) => r.emoji === action.emoji && r.by === me)
          if (idx >= 0) reactions.splice(idx, 1)
          else reactions.push({ emoji: action.emoji, by: me })
          return { ...m, reactions }
        }),
      }
    case 'DELETE_MESSAGE':
      return { ...state, messages: state.messages.filter((m) => m.id !== action.messageId) }
    case 'PIN_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.map((c) => c.id === action.conversationId ? { ...c, pinned: !c.pinned } : c),
      }
    case 'DELETE_CONVERSATION':
      return {
        ...state,
        conversations: state.conversations.filter((c) => c.id !== action.conversationId),
        messages: state.messages.filter((m) => {
          const conv = state.conversations.find((c) => c.id === action.conversationId)
          return !conv?.participantIds.includes(m.senderId) || !conv?.participantIds.includes(m.receiverId)
        }),
      }
    case 'TOGGLE_THEME':
      return { ...state, darkMode: !state.darkMode }
    case 'SAVE_DRAFT': {
      if (!action.text.trim() && !action.images.length) return state
      const draft: Draft = { id: `d${uid()}`, text: action.text, images: action.images, createdAt: new Date().toISOString() }
      return { ...state, drafts: [draft, ...state.drafts] }
    }
    case 'DELETE_DRAFT':
      return { ...state, drafts: state.drafts.filter((d) => d.id !== action.draftId) }
    case 'PUBLISH_SCHEDULED': {
      const tweet = (state.scheduledTweets ?? []).find((t) => t.id === action.tweetId)
      if (!tweet) return state
      return {
        ...state,
        tweets: [{ ...tweet, scheduledAt: undefined, createdAt: new Date().toISOString() }, ...state.tweets],
        scheduledTweets: state.scheduledTweets.filter((t) => t.id !== action.tweetId),
      }
    }
    case 'DELETE_SCHEDULED':
      return { ...state, scheduledTweets: state.scheduledTweets.filter((t) => t.id !== action.tweetId) }
    case 'PUBLISH_DUE': {
      const due = (state.scheduledTweets ?? []).filter((t) => t.scheduledAt && new Date(t.scheduledAt).getTime() <= Date.now())
      if (!due.length) return state
      return {
        ...state,
        tweets: [...due.map((t) => ({ ...t, scheduledAt: undefined, createdAt: new Date().toISOString() })), ...state.tweets],
        scheduledTweets: state.scheduledTweets.filter((t) => !due.some((d) => d.id === t.id)),
      }
    }
    case 'UPDATE_PROFILE':
      return { ...state, users: state.users.map((u) => u.id === me ? { ...u, ...action.patch } : u) }
    case 'ADD_COMMUNITY': {
      const id = `c${uid()}`
      return {
        ...state,
        communities: [{
          id, name: action.name, description: action.description, members: 1,
          icon: makeAvatar(id, action.name), banner: makeBanner(id),
          rules: ['友善交流，拒绝人身攻击', '禁止广告与垃圾信息'],
        }, ...state.communities],
        joinedCommunities: [id, ...state.joinedCommunities],
      }
    }
    case 'RESET':
      return seedState
    default:
      return state
  }
}

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>
      if (parsed.users && parsed.tweets && parsed.currentUserId) {
        return {
          ...seedState,
          ...parsed,
          muted: parsed.muted ?? [],
          blocked: parsed.blocked ?? [],
          followedTopics: parsed.followedTopics ?? [],
          drafts: parsed.drafts ?? [],
          scheduledTweets: parsed.scheduledTweets ?? [],
          pinnedTweetId: parsed.pinnedTweetId ?? null,
        } as AppState
      }
    }
  } catch { /* ignore corrupted storage */ }
  return seedState
}

function getUser(state: AppState, id: string) { return state.users.find((u) => u.id === id) }

interface StoreValue {
  state: AppState
  dispatch: React.Dispatch<Action>
  me: ReturnType<typeof getUser>
  userById: (id: string) => ReturnType<typeof getUser>
  tweetById: (id: string) => Tweet | undefined
  unreadNotifications: number
  unreadMessages: number
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* quota */ }
  }, [state])

  useEffect(() => {
    document.documentElement.dataset.theme = state.darkMode ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', state.darkMode ? '#000000' : '#ffffff')
  }, [state.darkMode])

  useEffect(() => {
    const timer = setInterval(() => {
      if (state.scheduledTweets?.some((t) => t.scheduledAt && new Date(t.scheduledAt).getTime() <= Date.now())) {
        dispatch({ type: 'PUBLISH_DUE' })
      }
    }, 5000)
    return () => clearInterval(timer)
  }, [state.scheduledTweets])

  const value = useMemo<StoreValue>(() => ({
    state,
    dispatch,
    me: getUser(state, state.currentUserId),
    userById: (id) => getUser(state, id),
    tweetById: (id) => state.tweets.find((t) => t.id === id),
    unreadNotifications: state.notifications.filter((n) => !n.read).length,
    unreadMessages: state.messages.filter((m) => m.receiverId === state.currentUserId && !m.read).length,
  }), [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
