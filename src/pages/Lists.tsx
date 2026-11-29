import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { List as ListIcon, Plus, MoreHorizontal } from 'lucide-react'
import { useStore } from '../store/store'
import { formatCount } from '../utils/format'
import Avatar from '../components/common/Avatar'
import Modal from '../components/common/Modal'
import TweetList from '../components/feed/TweetList'
import { showToast } from '../utils/toast'

interface CommunityList { id: string; name: string; description: string; memberIds: string[] }

const initialLists: CommunityList[] = [
  { id: 'l1', name: '科技圈朋友', description: '科技与 AI 领域的好朋友们', memberIds: ['u1','u2','u4','u5','u9','u12'] },
  { id: 'l2', name: '灵感来源', description: '设计与摄影的灵感账号', memberIds: ['u3','u8','u10'] },
]

export default function Lists() {
  const { state } = useStore()
  const navigate = useNavigate()
  const [lists, setLists] = useState(initialLists)
  const [selected, setSelected] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })

  const active = lists.find((l) => l.id === selected)
  const tweets = active ? state.tweets.filter((t) => active.memberIds.includes(t.authorId)) : []

  const create = () => {
    if (!form.name.trim()) return
    const list = { id: `l${Date.now()}`, name: form.name.trim(), description: form.description.trim(), memberIds: state.following.slice(0, 4) }
    setLists([list, ...lists]); setCreateOpen(false); setForm({ name: '', description: '' }); showToast('列表已创建')
  }

  return (
    <div className="page lists-page">
      <div className="page-header page-header--stacked">
        <div className="page-title-row"><h1>列表</h1><button className="icon-btn icon-btn--small" onClick={() => setCreateOpen(true)}><Plus size={20} /></button></div>
      </div>
      {!active ? (
        <>
          <div className="list-info-banner"><ListIcon size={40} /><h2>用列表整理你的时间线</h2><p>把关注的人分组，查看他们发布的全部帖子。</p><button className="primary-btn" onClick={() => setCreateOpen(true)}>创建新列表</button></div>
          <div className="list-grid">
            {lists.map((l) => (
              <button key={l.id} className="list-card" onClick={() => setSelected(l.id)}>
                <div className="list-card__avatars">{l.memberIds.slice(0, 4).map((id) => <Avatar key={id} user={state.users.find((u) => u.id === id)} size={36} />)}</div>
                <h3>{l.name}</h3>
                <div className="muted">{l.description}</div>
                <div className="muted small">{formatCount(l.memberIds.length)} 位成员</div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <button className="list-back" onClick={() => setSelected(null)}>← 所有列表</button>
          <div className="list-detail-head">
            <h2>{active.name}</h2><p className="muted">{active.description}</p>
            <div className="list-detail-members">
              {active.memberIds.slice(0, 6).map((id) => {
                const u = state.users.find((x) => x.id === id)
                return <button key={id} onClick={() => navigate(`/profile/${u?.handle}`)}><Avatar user={u} size={40} /></button>
              })}
            </div>
          </div>
          <TweetList tweets={tweets} emptyText="列表成员还没有发帖子" />
        </>
      )}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="创建新列表" width={520}>
        <div className="edit-profile-form">
          <label>名称<input value={form.name} placeholder="例如：科技圈" maxLength={25} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>描述<textarea value={form.description} placeholder="这个列表是关于什么的？" rows={3} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <div className="edit-form-actions"><button className="outline-btn" onClick={() => setCreateOpen(false)}>取消</button><button className="primary-btn" disabled={!form.name.trim()} onClick={create}>创建</button></div>
        </div>
      </Modal>
    </div>
  )
}
