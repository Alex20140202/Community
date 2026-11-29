import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Moon, Sun, ShieldCheck, Bell, Eye, Lock, Trash2, ChevronRight, ListChecks } from 'lucide-react'
import { useStore } from '../store/store'
import Avatar from '../components/common/Avatar'
import { showToast } from '../utils/toast'

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return <button className={`toggle ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)} aria-pressed={checked}><span /></button>
}

export default function Settings() {
  const { state, dispatch, me } = useStore()
  const navigate = useNavigate()
  const [privacy, setPrivacy] = useState(true)
  const [notifications, setNotifications] = useState(true)
  const [readReceipts, setReadReceipts] = useState(true)

  return (
    <div className="page settings-page">
      <div className="profile-header-bar">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="profile-header-name">设置</div>
      </div>
      <div className="settings-account">
        <Avatar user={me} size={56} />
        <div><strong>{me?.name}</strong><div className="muted">@{me?.handle}</div></div>
      </div>

      <div className="settings-section">
        <h2>显示</h2>
        <div className="settings-row">
          <div className="settings-row__icon">{state.darkMode ? <Moon size={20} /> : <Sun size={20} />}</div>
          <div className="settings-row__body"><strong>深色模式</strong><span className="muted">切换应用的显示主题</span></div>
          <Toggle checked={state.darkMode} onChange={() => dispatch({ type: 'TOGGLE_THEME' })} />
        </div>
      </div>

      <div className="settings-section">
        <h2>隐私与安全</h2>
        <div className="settings-row"><div className="settings-row__icon"><Lock size={20} /></div><div className="settings-row__body"><strong>保护你的帖子</strong><span className="muted">只有关注者可以查看你的帖子</span></div><Toggle checked={privacy} onChange={setPrivacy} /></div>
        <div className="settings-row"><div className="settings-row__icon"><Eye size={20} /></div><div className="settings-row__body"><strong>已读回执</strong><span className="muted">让对方知道你已读过私信</span></div><Toggle checked={readReceipts} onChange={setReadReceipts} /></div>
        <button className="settings-link" onClick={() => showToast('两步验证即将上线')}><ShieldCheck size={20} /> 两步验证 <ChevronRight size={18} /></button>
      </div>

      <div className="settings-section">
        <h2>通知</h2>
        <div className="settings-row"><div className="settings-row__icon"><Bell size={20} /></div><div className="settings-row__body"><strong>推送通知</strong><span className="muted">接收喜欢、转帖和回复的通知</span></div><Toggle checked={notifications} onChange={setNotifications} /></div>
      </div>

      <div className="settings-section">
        <h2>内容管理</h2>
        <button className="settings-link" onClick={() => navigate('/drafts')}><ListChecks size={20} /> 草稿与定时发布 <span className="muted small">({state.drafts.length + (state.scheduledTweets?.length ?? 0)})</span><ChevronRight size={18} /></button>
      </div>

      <div className="settings-section">
        <h2>你关注的话题</h2>
        <div className="settings-chips">
          {state.followedTopics.length ? state.followedTopics.map((topic) => (
            <button key={topic} className="settings-chip" onClick={() => { dispatch({ type: 'TOGGLE_TOPIC', topic }); showToast(`已取消关注 #${topic}`) }}>
              #{topic} <span>×</span>
            </button>
          )) : <span className="muted">暂无关注的话题</span>}
        </div>
      </div>

      <div className="settings-section">
        <h2>内容过滤</h2>
        <div className="filter-group">
          <strong>已静音的账号</strong>
          <div className="filter-chips">
            {state.muted.length ? state.muted.map((id) => (
              <button key={id} className="settings-chip" onClick={() => { dispatch({ type: 'TOGGLE_MUTE', userId: id }); showToast('已取消静音') }}>
                @{state.users.find((u) => u.id === id)?.handle} <span>×</span>
              </button>
            )) : <span className="muted">无</span>}
          </div>
        </div>
        <div className="filter-group">
          <strong>已屏蔽的账号</strong>
          <div className="filter-chips">
            {state.blocked.length ? state.blocked.map((id) => (
              <button key={id} className="settings-chip" onClick={() => { dispatch({ type: 'TOGGLE_BLOCK', userId: id }); showToast('已解除屏蔽') }}>
                @{state.users.find((u) => u.id === id)?.handle} <span>×</span>
              </button>
            )) : <span className="muted">无</span>}
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>数据</h2>
        <button className="settings-link danger" onClick={() => { if (window.confirm('确定要重置所有演示数据吗？此操作不可撤销。')) { dispatch({ type: 'RESET' }); navigate('/'); showToast('数据已重置') } }}>
          <Trash2 size={20} /> 重置所有演示数据 <ChevronRight size={18} />
        </button>
      </div>
      <div className="settings-footer">星社区 · 版本 1.0.0 · 仅供演示</div>
    </div>
  )
}
