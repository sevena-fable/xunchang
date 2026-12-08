import { useEffect, useRef, useState } from 'react'
import { sfxTap, sfxBell, sfxCoo } from '../lib/sfx'
import { BrassBell } from './Glyphs'
import './storybook.css'

const periods = { day: '白天', dusk: '黄昏', night: '夜晚' }
const targets = {
  room: [
    ['desk', '写信', 30, 54, 15.5, 8.5],
    ['mailbox', '来信', 13, 71, 5.8, 4.7],
    ['calendar', '日历', 74, 41.5, 5.8, 4.7],
    ['music', '留歌', 83, 37, 5.8, 4.7],
  ],
  desk: [['write', '拿起笔写信', 49, 63, 18, 13]],
  mailbox: [['mailbox', '打开来信', 24, 36, 47, 40]],
  calendar: [['calendar', '打开共同日历', 30, 14, 44, 64]],
  music: [['music', '打开留歌面板', 24, 37, 53, 35]],
}

function currentPeriod() {
  const hour = new Date().getHours()
  return hour >= 7 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'dusk' : 'night'
}

export default function StorybookHome({ onOpen, onTakeLetter, unreadCount = 0, children }) {
  const [view, setView] = useState('room')
  const [visited, setVisited] = useState(false)
  const [resting, setResting] = useState(false)
  const [ringing, setRinging] = useState(false)
  const [period, setPeriod] = useState('auto')
  const [clock, setClock] = useState(currentPeriod)
  const [failed, setFailed] = useState(false)
  const firstTarget = useRef(null)
  const focusOnArrival = useRef(false)
  const time = period === 'auto' ? clock : period
  const hasMail = unreadCount > 0
  const windowVisible = view === 'room' || view === 'desk'
  const pigeonPose = hasMail ? 'mail' : resting ? 'rest' : 'standing'
  const image = `/storybook/${view === 'room' || view === 'desk' ? `${view}-${time}` : view}.webp`

  useEffect(() => {
    const timer = setInterval(() => setClock(currentPeriod()), 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    setFailed(false)
    if (focusOnArrival.current) firstTarget.current?.focus()
  }, [view, image])

  useEffect(() => {
    if (!ringing) return
    const timer = setTimeout(() => setRinging(false), 750)
    return () => clearTimeout(timer)
  }, [ringing])

  function ringBell() {
    sfxBell()
    setRinging(true)
    setResting(false)
    setVisited(true)
  }

  function go(next, event) {
    sfxTap()
    focusOnArrival.current = event.detail === 0
    setView(next)
  }

  return (
    <main className="storybook-shell">
      <div className="storybook-frame" aria-label={view === 'room' ? '窗边小屋' : '物件近景'}>
        <img key={image} src={image} alt="" draggable="false" className="storybook-background" onError={() => setFailed(true)} />
        {failed && <p role="alert" className="storybook-load-error">画面未能加载，请刷新重试。</p>}
        {windowVisible && (hasMail || visited) && (
          <div className={`storybook-pigeon storybook-pigeon-${view}`} data-time={time}>
            <img src={`/storybook/pigeon-${pigeonPose}.webp`} alt={view === 'room' ? '窗台上的信鸽' : ''} draggable="false" />
            {view === 'desk' && (
              <button type="button" className="storybook-pigeon-action"
                aria-label={hasMail ? '取下信鸽带来的信' : '摸摸信鸽'}
                onClick={() => {
                  if (hasMail) {
                    setVisited(true)
                    setResting(false)
                    onTakeLetter()
                  }
                  else { sfxCoo(); setResting((value) => !value) }
                }} />
            )}
          </div>
        )}
        {targets[view].map(([target, label, left, top, width, height], index) => (
          <button key={`${view}-${target}`} ref={index === 0 ? firstTarget : undefined} type="button"
            className="storybook-hotspot"
            style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}
            aria-label={target === 'mailbox' && unreadCount ? `${label}，${unreadCount} 封未读` : label}
            onClick={(event) => {
              if (view === 'room') go(target, event)
              else { sfxTap(); onOpen(target) }
            }}>
            {target === 'mailbox' && unreadCount > 0 && <span className="storybook-unread">{unreadCount}</span>}
          </button>
        ))}
        {view === 'room' && <span className="storybook-bell storybook-bell-room" data-time={time} aria-hidden="true"><BrassBell size={64} /></span>}
        {view === 'desk' && (
          <button type="button" className={`storybook-bell storybook-bell-${view}`} data-time={time}
            aria-label="摇铃召唤信鸽" data-ringing={ringing || undefined}
            onClick={ringBell}>
            <BrassBell size={64} />
          </button>
        )}
        {view !== 'room' && <button className="storybook-back" type="button" onClick={(event) => go('room', event)}>‹ 返回房间</button>}
        <button className="storybook-settings" type="button" aria-label="设置" onClick={() => onOpen('settings')}>⚙</button>
      </div>
      <nav className="storybook-time" aria-label="场景时段">
        {Object.entries({ auto: '随时间', ...periods }).map(([value, label]) => <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}>{label}</button>)}
      </nav>
      {children}
    </main>
  )
}
