// 台历 —— 分享过文字的日子自动标记小红点，按日期回看摘录。
import { useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { dayKey } from '../lib/letterFormat'
import Panel from './Panel'
import { sfxTap, sfxPaper } from '../lib/sfx'

const WEEK = ['日', '一', '二', '三', '四', '五', '六']

function CalendarPanel({ open, onClose, history, unread = [], mySealed = [], userId, onRead }) {
  const today = new Date()
  const reducedMotion = useReducedMotion()
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [picked, setPicked] = useState(null)

  // 按内容创建日期分组，使用浏览器所在时区。
  const byDay = useMemo(() => {
    const map = {}
    history.forEach((l) => {
      const k = dayKey(l.sealed_at)
      ;(map[k] ||= []).push(l)
    })
    return map
  }, [history])

  // 这个月的格子：前面补空格，让 1 号落在正确的星期下
  const cells = useMemo(() => {
    const first = new Date(cursor.y, cursor.m, 1)
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate()
    const pad = first.getDay()
    return [...Array(pad).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  }, [cursor])

  function move(step) {
    sfxPaper()
    setPicked(null)
    setCursor(({ y, m }) => {
      const d = new Date(y, m + step, 1)
      return { y: d.getFullYear(), m: d.getMonth() }
    })
  }

  const monthKey = `${cursor.y}-${String(cursor.m + 1).padStart(2, '0')}`
  const pickedLetters = picked ? (byDay[picked] || []) : []
  const monthCount = Object.keys(byDay).filter((k) => k.startsWith(monthKey)).length

  return (
    <Panel
      open={open}
      onClose={() => { setPicked(null); onClose() }}
      title="共同日历" variant="calendar"
      subtitle={monthCount ? '分享过的文字，都在这里' : '这个月还很安静'}
      width="max-w-md"
    >
      {[[unread, '还没看过'], [mySealed, '还未分享']].map(([items, label]) => items.length > 0 && (
        <details key={label} open className="mb-4" aria-label={label}>
          <summary className="mb-2 cursor-pointer text-sm text-[var(--panel-muted)]">{label} · {items.length}</summary>
          <div className="thin-scroll max-h-32 space-y-2 overflow-y-auto">
            {items.map((letter) => <button key={letter.id} onClick={() => onRead(letter)} className="panel-box flex w-full gap-3 px-3 py-2 text-left text-sm hover:bg-[var(--panel-soft)]"><span className="shrink-0 text-xs">{dayKey(letter.sealed_at)}</span><span className="truncate">{letter.content.trim() || '（照片）'}</span></button>)}
          </div>
        </details>
      ))}
      {/* 台历上方的铁圈 */}
      <div className="calendar-binding mb-3 flex justify-center gap-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: 'linear-gradient(180deg,var(--panel-soft-strong),var(--panel-field-focus))', boxShadow: 'inset 0 -1px 1px rgba(255,255,255,0.6)' }}
          />
        ))}
      </div>

      {/* 月份切换 */}
      <div className="calendar-month mb-4 flex items-center justify-between px-1">
        <button onClick={() => move(-1)} className="px-2 text-lg text-[var(--panel-muted)] transition-colors hover:text-[var(--panel-ink)]" aria-label="上个月">‹</button>
        <div className="text-center">
          <p className="text-2xl tracking-[0.1em] text-[var(--panel-ink)]">
            {String(cursor.m + 1).padStart(2, '0')}
            <span className="ml-2 text-xs tracking-[0.28em] text-[var(--panel-muted)]">{cursor.y}</span>
          </p>
        </div>
        <button onClick={() => move(1)} className="px-2 text-lg text-[var(--panel-muted)] transition-colors hover:text-[var(--panel-ink)]" aria-label="下个月">›</button>
      </div>

      {/* 星期表头 */}
      <div className="calendar-week grid grid-cols-7 gap-1 text-center text-[10px] tracking-widest text-[var(--panel-faint)]">
        {WEEK.map((w) => <span key={w} className="py-1">{w}</span>)}
      </div>

      {/* 日子 */}
      <div className="calendar-days mt-1 grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={`p${i}`} />
          const key = `${monthKey}-${String(d).padStart(2, '0')}`
          const items = byDay[key]
          const isToday =
            d === today.getDate() && cursor.m === today.getMonth() && cursor.y === today.getFullYear()
          const isPicked = picked === key
          return (
            <button
              key={key}
              aria-label={`${key}${items ? `，${items.length} 条内容` : ''}${items?.some((letter) => unread.some((item) => item.id === letter.id)) ? '，有未读' : ''}`}
              onClick={() => { sfxTap(); setPicked(isPicked ? null : (items ? key : null)) }}
              className="relative flex h-10 flex-col items-center justify-center rounded-lg text-sm transition-colors"
              style={{
                color: items ? 'var(--panel-ink)' : 'var(--panel-faint)',
                background: isPicked ? 'var(--panel-soft-strong)' : items ? 'var(--panel-field)' : 'transparent',
                border: isToday ? '1px solid var(--panel-field-focus)' : '1px solid transparent',
                cursor: items ? 'pointer' : 'default',
              }}
            >
              {d}
              {items && (
                <motion.span
                  initial={reducedMotion ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute bottom-1 h-[3.5px] w-[3.5px] rounded-full"
                  style={{ background: '#97672d', boxShadow: '0 0 0 1px var(--panel-field)' }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* 点开某一天，看那天分享的文字 */}
      <AnimatePresence mode="wait">
        {picked && (
          <motion.div
            key={picked}
            initial={reducedMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={reducedMotion ? { duration: 0 } : undefined}
            className="overflow-hidden"
          >
            <p className="mb-2 mt-5 text-[11px] tracking-[0.28em] text-[var(--panel-muted)]">
              {picked.slice(5).replace('-', ' 月 ')} 日 · {pickedLetters.length} 条
            </p>
            <div className="thin-scroll flex max-h-40 flex-col gap-2 overflow-y-auto pr-1">
              {pickedLetters.map((l) => {
                const text = l.content?.trim()
                const preview = text ? (text.length > 20 ? text.slice(0, 20) + '…' : text) : '（照片）'
                return (
                  <button
                    key={l.id}
                    onClick={() => { sfxTap(); onRead(l) }}
                    className="panel-box flex items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[var(--panel-soft)]"
                  >
                    <span className="shrink-0 text-xs text-[var(--panel-muted)]">{l.sender_id === userId ? '你分享的' : '对方分享的'}</span>
                    <span className="flex-1 truncate">{preview}</span>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!picked && (
        <p className="mt-5 text-center text-[11px] tracking-widest text-[var(--panel-faint)]">
          点开标了红点的日子，看看分享过什么
        </p>
      )}
    </Panel>
  )
}

export default CalendarPanel
