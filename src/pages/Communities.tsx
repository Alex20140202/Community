import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, Plus, ShieldCheck, Search } from 'lucide-react'
import { useStore } from '../store/store'
import { formatCount } from '../utils/format'
import Avatar from '../components/common/Avatar'
import Modal from '../components/common/Modal'
import { showToast } from '../utils/toast'

export default function Communities() {
  const { state, dispatch } = useStore()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'discover' | 'joined'>('discover')
  const [createOpen, setCreateOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState({ name: '', description: '' })

  const communities = state.communities.filter((c) => c.name.includes(query) || c.description.includes(query))
  const list = tab === 'discover' ? communities : communities.filter((c) => state.joinedCommunities.includes(c.id))

  const create = () => {
    if (!form.name.trim()) return
    dispatch({ type: 'ADD_COMMUNITY', name: form.name.trim(), description: form.description.trim() || '欢迎来到我的社区！' })
    setCreateOpen(false); setForm({ name: '', description: '' }); showToast('社区创建成功')
  }

  return (
    <div className="page communities-page">
      <div className="page-header page-header--stacked">
        <div className="page-title-row"><h1>社区</h1><button className="icon-btn icon-btn--small" onClick={() => setCreateOpen(true)}><Plus size={20} /></button></div>
        <div className="tabs">
          <button className={tab === 'discover' ? 'active' : ''} onClick={() => setTab('discover')}>发现</button>
          <button className={tab === 'joined' ? 'active' : ''} onClick={() => setTab('joined')}>已加入</button>
        </div>
      </div>

      <div className="communities-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索社区" /></div>

      <div className="community-hero">
        <div><h2>找到与你志同道合的人</h2><p>围绕共同的兴趣与话题，建立属于你的圈子。</p></div>
        <button className="outline-btn" onClick={() => setCreateOpen(true)}>创建社区</button>
      </div>

      <div className="community-list">
        {list.map((c) => {
          const joined = state.joinedCommunities.includes(c.id)
          return (
            <div key={c.id} className="community-card" onClick={() => navigate(`/community/${c.id}`)}>
              <div className="community-card__banner">
                <img src={c.banner} alt="" />
                <Avatar src={c.icon} name={c.name} size={68} rounded={false} />
              </div>
              <div className="community-card__body">
                <h3>{c.name} <ShieldCheck size={16} color="var(--accent)" /></h3>
                <div className="muted">{formatCount(c.members)} 位成员</div>
                <p>{c.description}</p>
                <button className={joined ? 'outline-btn' : 'primary-btn'}
                  onClick={(e) => { e.stopPropagation(); dispatch({ type: 'TOGGLE_JOIN', communityId: c.id }); showToast(joined ? `已退出 ${c.name}` : `已加入 ${c.name}`) }}>
                  {joined ? '已加入' : '加入'}
                </button>
              </div>
            </div>
          )
        })}
        {!list.length && <div className="empty-state">这里还没有社区</div>}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="创建新社区" width={540}>
        <div className="edit-profile-form">
          <label>社区名称<input value={form.name} maxLength={40} placeholder="给你的社区起个名字" onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>社区简介<textarea value={form.description} rows={4} maxLength={200} placeholder="这个社区是关于什么的？" onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <div className="edit-form-actions">
            <button className="outline-btn" onClick={() => setCreateOpen(false)}>取消</button>
            <button className="primary-btn" disabled={!form.name.trim()} onClick={create}>创建</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
