export interface User {
  id: string
  name: string
  handle: string
  avatar: string
  banner: string
  bio: string
  verified: boolean
  premium: boolean
  followers: number
  following: number
  joined: string
  location?: string
  website?: string
}

export interface PollOption {
  text: string
  votes: number
}

export interface Tweet {
  id: string
  authorId: string
  text: string
  createdAt: string
  images: string[]
  replyTo: string | null
  quoteOf: string | null
  likes: string[]
  reposts: string[]
  bookmarks: string[]
  views: number
  poll?: { options: PollOption[]; endsAt: string }
  communityId?: string
  scheduledAt?: string
  editedAt?: string
}

export interface Draft {
  id: string
  text: string
  images: string[]
  createdAt: string
}

export interface Community {
  id: string
  name: string
  description: string
  members: number
  icon: string
  banner: string
  rules: string[]
}

export interface Notification {
  id: string
  type: 'like' | 'repost' | 'follow' | 'reply' | 'mention' | 'quote'
  actorId: string
  tweetId?: string
  text?: string
  createdAt: string
  read: boolean
}

export interface MessageReaction {
  emoji: string
  by: string
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  text: string
  createdAt: string
  read: boolean
  images?: string[]
  reactions?: MessageReaction[]
  replyTo?: string
}

export interface Conversation {
  id: string
  participantIds: string[]
  updatedAt: string
  pinned?: boolean
  lastReadAt?: string
}

export interface Trend {
  category: string
  title: string
  count: string
}

export interface AppState {
  currentUserId: string
  users: User[]
  tweets: Tweet[]
  communities: Community[]
  joinedCommunities: string[]
  following: string[]
  notifications: Notification[]
  messages: Message[]
  conversations: Conversation[]
  darkMode: boolean
  pinnedTweetId: string | null
  muted: string[]
  blocked: string[]
  followedTopics: string[]
  drafts: Draft[]
  scheduledTweets: Tweet[]
}
