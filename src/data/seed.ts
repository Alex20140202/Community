import type { AppState, User, Tweet, Community, Notification, Message, Conversation, Trend } from '../types'
import { makeAvatar, makeBanner, makeImage } from '../utils/visuals'

// 所有人物、机构、产品与网站均为虚构的演示内容。
const u = (
  id: string, name: string, handle: string, bio: string,
  followers: number, following: number, verified = false, premium = false,
  location = '', website = ''
): User => ({
  id, name, handle, avatar: makeAvatar(handle, name), banner: makeBanner(handle),
  bio, verified, premium, followers, following,
  joined: '2020年6月', location, website,
})

export const seedUsers: User[] = [
  u('me', '林晓', 'xiaolin_dev', '全栈开发者 · 热爱开源 ☕\n用代码造点有趣的东西', 1284, 386, false, true, '杭州', 'xiaolin.example'),
  u('u1', '陆星辰', 'stellar_lu', '星际探索 / 前沿科技 · 把想法变成现实', 212000000, 980, true, true, '地球', 'stellar.example'),
  u('u2', '心智实验室', 'mindlab', '安全、可靠、有益的通用人工智能研究', 48000000, 120, true, true, '旧金山', 'mindlab.example'),
  u('u3', '光影工坊', 'lightframe', '影视制作 / 数码影像 / 摄影', 9200000, 412, true, true, '上海', 'lightframe.example'),
  u('u4', '星曜芯片', 'starchip', '加速计算 · AI · 图形技术', 1200000, 88, true, true, '圣克拉拉', 'starchip.example'),
  u('u5', '陈默', 'mchen_ml', '深度学习 / 系统 / 讲故事的人', 320000, 240, true, true, '西雅图', 'mchen.example'),
  u('u6', '星球日报', 'planetdaily', '全球资讯 · 即时报道 · 你身边的新闻', 156000000, 32, true, false, '北京', 'planetdaily.example'),
  u('u7', '独立开发者日报', 'indie_hacker', '每天分享独立开发者的故事与产品', 128000, 890, false, true, '深圳', 'indiehub.example'),
  u('u8', '小满的设计日常', 'xiaoman_design', '产品设计师 · 设计系统 · 像素控', 86000, 520, false, true, '北京', 'xiaoman.example'),
  u('u9', 'NLP 论文速递', 'nlp_papers', '每天一篇自然语言处理前沿论文解读', 245000, 180, true, false, '新加坡', 'nlpdigest.example'),
  u('u10', '摄影师阿森', 'arsen_photo', '街头摄影 / 人文纪实 · 星曜 X100', 412000, 760, true, true, '重庆', 'arsen.example'),
  u('u11', '新手程序员', 'codnewbie', '前端练习生，正在学习编程', 1240, 310, false, false, '成都'),
  u('u12', '极客视界', 'geekview', '科技 · 数码 · 生活方式', 6800000, 210, true, true, '北京', 'geekview.example'),
]

const now = Date.now()
const ago = (m: number) => new Date(now - m * 60000).toISOString()

let tid = 100
const t = (
  authorId: string, text: string, minutesAgo: number,
  opts: Partial<Tweet> = {}
): Tweet => ({
  id: `t${tid++}`, authorId, text, createdAt: ago(minutesAgo),
  images: [], replyTo: null, quoteOf: null, likes: [], reposts: [],
  bookmarks: [], views: Math.floor(Math.random() * 90000) + 1200,
  ...opts,
})

export const seedTweets: Tweet[] = [
  t('u1', '有些想法，只有写出来才会变得清晰。把复杂的问题拆成最简单的步骤，答案往往就在眼前。🚀', 8, { likes: ['u2','u3','u5','u7','me','u10'], reposts: ['u3','me'], views: 1820000 }),
  t('u2', 'Mind-1 大模型正式发布：更强推理、更长上下文、更可靠的事实性。今天起向所有用户逐步开放。🧵', 24, { likes: ['u1','u4','u5','u9','me','u11','u6'], reposts: ['u1','u4','u9','me'], views: 4200000, images: [makeImage('mind1', 'Mind-1')] }),
  t('u3', '花了三个月，我们用一台手机拍出了一部电影级别的短片。这是成片，以及我们踩过的坑。', 52, { likes: ['u1','u8','u10','me','u12'], reposts: ['u10','me'], images: [makeImage('film1', '幕后花絮'), makeImage('film2', '成片截图'), makeImage('film3', '调色对比')], views: 880000 }),
  t('u5', '很多人问我怎么学深度学习。我的答案一直是：先动手，把代码跑起来，再回头补理论。理解是自下而上的。', 90, { likes: ['u2','u9','u7','me'], reposts: ['u9','me'], views: 340000, communityId: 'c2' }),
  t('u8', '分享一套我最近在做的设计系统配色。暗色模式的关键不是把白色翻转成黑色，而是重新思考层级。🎨', 140, { likes: ['u3','u11','me','u7'], reposts: ['u3'], images: [makeImage('design', 'Design System')], views: 126000, communityId: 'c5' }),
  t('u7', '独立开发第 100 天：本月 MRR 突破 1 万美元。一个很小的工具，解决一个很具体的痛点。这就是全部秘诀。', 180, { likes: ['u1','u5','u11','me','u8'], reposts: ['u5','me','u11'], views: 210000, communityId: 'c4' }),
  t('u6', '【星球日报】一颗新的气象卫星成功发射，将进一步提升天气预报的精准度。', 220, { likes: ['u1','u3','u12'], reposts: ['u2','u4'], views: 5600000 }),
  t('u9', '刚读完这篇关于长上下文 Transformer 的论文，做了个通俗解读。核心结论：位置外推仍是最大挑战。📄', 280, { likes: ['u2','u5','u7'], reposts: ['u5'], views: 98000, communityId: 'c2', poll: { options: [{ text: '已读原文', votes: 320 }, { text: '只看解读', votes: 890 }, { text: '完全没懂', votes: 210 }], endsAt: new Date(now + 3600000).toISOString() } }),
  t('u10', '清晨 6 点的山城，雾气还没散。街头摄影最迷人的，是那些不期而遇的瞬间。📷', 340, { likes: ['u3','u8','u12','me'], reposts: ['u3'], images: [makeImage('photo1', '雾都清晨'), makeImage('photo2', '街角')], views: 156000, communityId: 'c3' }),
  t('u4', '星曜 X1 架构正式发布：训练性能相比上一代提升 4 倍，推理吞吐提升 30 倍。AI 的算力时代才刚刚开始。', 400, { likes: ['u1','u2','u5'], reposts: ['u1','u2'], views: 1900000 }),
  t('u12', '2026 年最值得买的数码产品盘点，从手机到耳机，每一款都经过我们实测。', 460, { likes: ['u3','u10','me'], reposts: [], images: [makeImage('gadgets', '年度盘点')], views: 720000 }),
  t('me', '用 React 做了一个超级社区应用，包含信息流、社区、私信、通知、定时发帖……代码全开源，欢迎来逛！💻', 500, { likes: ['u7','u11','u8'], reposts: ['u7'], views: 12400, communityId: 'c1' }),
  t('u11', '今天终于搞懂了状态更新的依赖数组，感谢社区里耐心解答的朋友们！❤️', 560, { likes: ['me','u7','u8'], reposts: [], views: 3200 }),
  t('u2', '安全、可靠、可控。我们相信 AI 应该服务于每一个人。', 640, { likes: ['u1','u4','u6'], reposts: ['u4'], views: 2200000, replyTo: 't101' }),
  t('u5', '回复 @stellar_lu：这个思路和我最近在做的项目很像，关键是先把反馈循环做短。', 720, { likes: ['u7','u9'], reposts: [], views: 46000, replyTo: 't100' }),
  t('u3', '又是一个不眠之夜。导入完素材，明天开始剪辑。', 800, { likes: ['u8','u10'], reposts: [], views: 78000, quoteOf: 't101' }),
  t('u7', '一个反直觉的事实：产品功能越少，用户反而越喜欢。克制是一种能力。', 900, { likes: ['me','u8','u11','u5'], reposts: ['me'], views: 132000 }),
  t('u8', '按钮的点击区域至少 44×44pt，这是无障碍设计的最低要求，也是最好用的尺寸。', 1000, { likes: ['u7','u11'], reposts: [], views: 42000 }),
  t('u1', 'The future is going to be wild. 🚀', 1200, { likes: ['u2','u4','u5','u7','u10','u12','me'], reposts: ['u2','u4','u5'], views: 3400000 }),
  t('u10', '星曜 X100 一周使用体验：它让我重新爱上了「慢拍摄」。', 1400, { likes: ['u3','u12','me'], reposts: ['u3'], images: [makeImage('x100', 'X100')], views: 89000 }),
  t('u9', '论文阅读清单更新：本周 12 篇大模型推理加速相关论文，已整理好。', 1600, { likes: ['u5','u2'], reposts: ['u5'], views: 67000 }),
  t('u6', '提醒：明日多地有强降雨，请注意出行安全。', 1800, { likes: ['u3','u12'], reposts: [], views: 1200000 }),
  t('u4', '开发者大会直播回放已上线，感兴趣的朋友可以回看。', 2100, { likes: ['u1','u2','u5'], reposts: [], views: 340000 }),
  t('u12', '你更喜欢深色模式还是浅色模式？', 2400, { likes: ['u8','u11','me'], reposts: [], views: 210000, poll: { options: [{ text: '深色 🌙', votes: 5600 }, { text: '浅色 ☀️', votes: 3200 }], endsAt: new Date(now - 1000).toISOString() } }),
  t('u7', '独立开发者的最大优势：可以快速试错，不用开会。', 2800, { likes: ['me','u11','u5'], reposts: ['me'], views: 98000 }),
  t('me', '新的周末计划：把家里闲置的开发板改造成一个家庭服务器。有做过的小伙伴求指教！', 3200, { likes: ['u7','u11'], reposts: [], views: 5600 }),
]

export const seedCommunities: Community[] = [
  { id: 'c1', name: '开发者茶馆', description: '程序员的树洞与茶馆。聊代码、聊工具、聊生活，也聊那些只有同行才懂的梗。', members: 128400, icon: makeAvatar('devtea', '开发者茶馆'), banner: makeBanner('devtea'), rules: ['友善交流，拒绝人身攻击', '禁止广告与垃圾信息', '技术问题请尽量提供上下文'] },
  { id: 'c2', name: 'AI 研究前沿', description: '大模型、深度学习与 AI 工程的论文解读和实战讨论。', members: 86400, icon: makeAvatar('airesearch', 'AI研究前沿'), banner: makeBanner('airesearch'), rules: ['鼓励引用论文原文', '分享可复现的实验', '拒绝标题党'] },
  { id: 'c3', name: '摄影同好会', description: '用镜头记录生活。风光、街头、人像，欢迎一切热爱光影的人。', members: 54200, icon: makeAvatar('photoclub', '摄影同好会'), banner: makeBanner('photoclub'), rules: ['请注明拍摄设备', '尊重被拍摄者隐私', '每周一个摄影主题'] },
  { id: 'c4', name: '独立开发者', description: '一个人，也能做产品。分享你的 MVP、收入数据和踩坑经验。', members: 32100, icon: makeAvatar('indie', '独立开发者'), banner: makeBanner('indie'), rules: ['真诚分享真实数据', '互相支持，拒绝嘲讽', '禁止引流外链'] },
  { id: 'c5', name: '设计灵感站', description: 'UI/UX、品牌、动效——一切关于设计的好灵感。', members: 76800, icon: makeAvatar('designhub', '设计灵感站'), banner: makeBanner('designhub'), rules: ['注明作品来源', '鼓励建设性反馈', '禁止未授权的商业转载'] },
  { id: 'c6', name: '光影工坊粉丝俱乐部', description: '影视制作、数码科技与幕后故事，不定期福利掉落。', members: 210000, icon: makeAvatar('filmfan', '光影工坊粉丝俱乐部'), banner: makeBanner('filmfan'), rules: ['文明发言', '禁止剧透', '禁止搬运付费内容'] },
]

export const seedTrends: Trend[] = [
  { category: '科技 · 热门', title: 'Mind-1 大模型', count: '82.4万 条帖子' },
  { category: '趋势 · 中国', title: '#用镜头记录生活', count: '12.8万 条帖子' },
  { category: '科技 · 趋势', title: '星曜 X1 架构', count: '9.6万 条帖子' },
  { category: '商业 · 趋势', title: '独立开发', count: '4.2万 条帖子' },
  { category: '娱乐 · 热门', title: '#年度数码盘点', count: '31.5万 条帖子' },
  { category: '设计 · 趋势', title: '暗色模式', count: '2.8万 条帖子' },
  { category: '体育 · 趋势', title: '周末赛事', count: '18.9万 条帖子' },
]

const seedNotifications: Notification[] = [
  { id: 'n1', type: 'like', actorId: 'u1', tweetId: 't111', createdAt: ago(12), read: false },
  { id: 'n2', type: 'follow', actorId: 'u7', createdAt: ago(45), read: false },
  { id: 'n3', type: 'repost', actorId: 'u7', tweetId: 't111', createdAt: ago(120), read: false },
  { id: 'n4', type: 'reply', actorId: 'u11', tweetId: 't125', text: '太强了！能出个教程吗？', createdAt: ago(300), read: true },
  { id: 'n5', type: 'mention', actorId: 'u8', tweetId: 't111', text: '这个配色方案太好看了 @xiaolin_dev', createdAt: ago(600), read: true },
  { id: 'n6', type: 'like', actorId: 'u3', tweetId: 't111', createdAt: ago(900), read: true },
]

const seedMessages: Message[] = [
  { id: 'm1', senderId: 'u7', receiverId: 'me', text: '你好！看了你的开源项目，非常棒 👍', createdAt: ago(180), read: true, reactions: [{ emoji: '❤️', by: 'me' }] },
  { id: 'm2', senderId: 'me', receiverId: 'u7', text: '谢谢！你的独立开发日报我一直有在追～', createdAt: ago(175), read: true },
  { id: 'm3', senderId: 'u7', receiverId: 'me', text: '有机会可以一起做个播客聊聊开源项目 😄', createdAt: ago(60), read: false, replyTo: 'm2', reactions: [{ emoji: '🎉', by: 'me' }] },
  { id: 'm4', senderId: 'u8', receiverId: 'me', text: '设计系统那篇我看完了，学到了很多！', createdAt: ago(240), read: true },
  { id: 'm5', senderId: 'me', receiverId: 'u8', text: '哈哈那就好，有想法随时交流 🎨', createdAt: ago(230), read: true, reactions: [{ emoji: '👍', by: 'u8' }] },
  { id: 'm6', senderId: 'u11', receiverId: 'me', text: '你好，能请教一下前端性能优化吗？', createdAt: ago(30), read: false },
  { id: 'm7', senderId: 'me', receiverId: 'u11', text: '当然可以，晚点我整理一份笔记发你。', createdAt: ago(25), read: false },
  { id: 'm8', senderId: 'u7', receiverId: 'me', text: '这是我最近做的新界面，帮我看看配色？', createdAt: ago(15), read: false, images: [makeImage('dm-design', '界面草稿')] },
]

const seedConversations: Conversation[] = [
  { id: 'conv1', participantIds: ['me', 'u7'], updatedAt: ago(15), pinned: true, lastReadAt: ago(70) },
  { id: 'conv2', participantIds: ['me', 'u8'], updatedAt: ago(230), lastReadAt: ago(220) },
  { id: 'conv3', participantIds: ['me', 'u11'], updatedAt: ago(25), lastReadAt: ago(35) },
]

export const seedState: AppState = {
  currentUserId: 'me',
  users: seedUsers,
  tweets: seedTweets,
  communities: seedCommunities,
  joinedCommunities: ['c1', 'c4'],
  following: ['u1', 'u2', 'u3', 'u5', 'u7', 'u8', 'u10', 'u12', 'u6'],
  notifications: seedNotifications,
  messages: seedMessages,
  conversations: seedConversations,
  darkMode: true,
  pinnedTweetId: 't111',
  muted: [],
  blocked: [],
  followedTopics: ['Mind-1 大模型', '独立开发', '暗色模式'],
  drafts: [],
  scheduledTweets: [],
}
