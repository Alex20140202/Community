import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Users, ShieldCheck, Settings2, CheckCircle2 } from 'lucide-react'
import { useStore } from '../store/store'
import { formatCount } from '../utils/format'
import Avatar from '../components/common/Avatar'
import ComposeBox from '../components/feed/ComposeBox'
import TweetList from '../components/feed/TweetList'
import { showToast } from '../utils/toast'

const tabs = ['帖子', '成员', '规则'] as const

export default function CommunityDetail() {
  const { id } = useParams<{ id: string }>()
  const { state, dispatch, me } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<typeof tabs[number]>('帖子')
  const community = state.communities.find((c) => c.id === id)

  if (!community) return <div className="page"><div className="empty-state">找不到该社区</div></div>
  const joined = state.joinedCommunities.includes(community.id)
  const tweets = state.tweets.filter((t) => t.communityId === community.id)
  const members = state.users.slice(0, 6)

  return (
    <div className="page community-detail">
      <div className="profile-header-bar">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div><div className="profile-header-name">{community.name}</div><div className="muted">{formatCount(community.members)} 位成员</div></div>
        <button className="icon-btn icon-btn--small" style={{ marginLeft: 'auto' }} onClick={() => showToast('社区设置即将上线')}><Settings2 size={18} /></button>
      </div>

      <div className="community-detail-banner"><img src={community.banner} alt="" /></div>
      <div className="community-detail-info">
        <Avatar src={community.icon} name={community.name} size={84} rounded={false} />
        <div className="community-detail-info__main">
          <h1>{community.name} <ShieldCheck size={18} color="var(--accent)" /></h1>
          <div className="muted">{formatCount(community.members + (joined ? 1 : 0))} 位成员</div>
          <p>{community.description}</p>
        </div>
        <button className={joined ? 'outline-btn' : 'primary-btn'} onClick={() => { dispatch({ type: 'TOGGLE_JOIN', communityId: community.id }); showToast(joined ? '已退出社区' : '已加入社区') }}>
          {joined ? '已加入' : '加入社区'}
        </button>
      </div>

      <div className="profile-tabs tabs">
        {tabs.map((t) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === '帖子' && (
        <>
          {joined ? <ComposeBox placeholder={`在 ${community.name} 中发帖`} communityId={community.id} compact />
            : <div className="community-join-hint"><Users size={18} /> 加入社区后即可发帖参与讨论</div>}
          <TweetList tweets={tweets} emptyText="社区里还没有帖子，来发第一条吧" />
        </>
      )}
      {tab === '成员' && (
        <div className="member-list">
          {members.map((u) => (
            <button key={u.id} className="member-row" onClick={() => navigate(`/profile/${u.handle}`)}>
              <Avatar user={u} size={44} />
              <div><strong>{u.name}</strong><div className="muted">@{u.handle}</div></div>
              {u.id === me?.id && <span className="member-you">你</span>}
            </button>
          ))}
        </div>
      )}
      {tab === '规则' && (
        <div className="rules-list">
          <h3>社区规则</h3>
          {community.rules.map((rule, i) => (
            <div key={i} className="rule-row"><CheckCircle2 size={19} color="var(--accent)" /> <span>{rule}</span></div>
          ))}
          <p className="muted small">违反规则的内容可能会被移除，严重者将被移出社区。</p>
        </div>
      )}
    </div>
  )
}
