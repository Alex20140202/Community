import { useState } from 'react'
import { Radio, Mic, Headphones, ArrowLeft, Play, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/common/Avatar'
import { useStore } from '../store/store'
import { showToast } from '../utils/toast'
import Modal from '../components/common/Modal'

const spaces = [
  { id: 's1', title: 'AI 会取代程序员吗？', hostId: 'u5', listeners: 1280, live: true, topic: '科技' },
  { id: 's2', title: '独立开发的第一个 100 天', hostId: 'u7', listeners: 342, live: true, topic: '创业' },
  { id: 's3', title: '街头摄影的「决定性瞬间」', hostId: 'u10', listeners: 896, live: false, topic: '摄影' },
  { id: 's4', title: '设计系统的前世今生', hostId: 'u8', listeners: 521, live: false, topic: '设计' },
]

export default function Spaces() {
  const { state, userById } = useStore()
  const navigate = useNavigate()
  const [active, setActive] = useState<(typeof spaces)[number] | null>(null)

  return (
    <div className="page spaces-page">
      <div className="profile-header-bar">
        <button className="icon-btn" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
        <div className="profile-header-name">空间</div>
      </div>
      <div className="spaces-hero">
        <Radio size={38} />
        <h1>空间</h1>
        <p>加入实时语音房间，与社区里的人畅聊。</p>
      </div>
      <div className="spaces-section-title"><span className="live-dot" /> 正在进行</div>
      {spaces.filter((s) => s.live).map((s) => (
        <button key={s.id} className="space-card" onClick={() => setActive(s)}>
          <div className="space-card__icon"><Mic size={22} /></div>
          <div className="space-card__body">
            <div className="space-card__live"><span className="live-dot" /> LIVE · {s.topic}</div>
            <h3>{s.title}</h3>
            <div className="space-hosts">
              <Avatar user={userById(s.hostId)} size={22} />
              <span className="muted">主持人 {userById(s.hostId)?.name} · {s.listeners} 人在听</span>
            </div>
          </div>
          <Play size={18} />
        </button>
      ))}
      <div className="spaces-section-title">稍后收听</div>
      {spaces.filter((s) => !s.live).map((s) => (
        <button key={s.id} className="space-card" onClick={() => showToast('该空间尚未开始')}>
          <div className="space-card__icon"><Headphones size={22} /></div>
          <div className="space-card__body"><div className="muted small">{s.topic}</div><h3>{s.title}</h3><div className="muted small">{s.listeners} 人预约</div></div>
        </button>
      ))}

      <Modal open={!!active} onClose={() => setActive(null)} title={active?.title} width={480}>
        {active && (
          <div className="space-room">
            <div className="space-room__live"><span className="live-dot" /> 正在直播 · {active.listeners} 人在听</div>
            <div className="space-room__hosts">
              {[active.hostId, 'u1', 'u3', 'u9'].map((id, i) => (
                <div key={id} className="space-avatar"><Avatar user={userById(id)} size={52} /><span>{userById(id)?.name}</span>{i === 0 && <em>主持人</em>}</div>
              ))}
            </div>
            <div className="space-room__note"><Users size={16} /> 这是演示空间。真实音频功能需要接入语音服务。</div>
            <button className="outline-btn" onClick={() => { showToast('你已退出空间'); setActive(null) }}>退出空间</button>
          </div>
        )}
      </Modal>
    </div>
  )
}
