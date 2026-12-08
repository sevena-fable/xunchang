import Modal from './Modal'

function Panel({ open, title, subtitle, onClose, children, width = 'max-w-lg', variant = 'default' }) {
  return (
    <Modal open={open} onClose={onClose} label={title || '面板'}>
      <section className={`panel-card panel-dialog-card panel-variant-${variant} w-full ${width}`}>
        <header className="panel-header">
          <h3 className="panel-title">{title}</h3>
          <svg className="panel-title-flourish" viewBox="0 0 180 20" fill="none" aria-hidden="true">
            <path d="M8 10h53c13 0 19 5 29 5s16-5 29-5h53M90 15V4" />
            <path d="M85 12c-12 0-16-6-16-9 10-1 15 3 16 9ZM95 12c12 0 16-6 16-9-10-1-15 3-16 9Z" />
            <path d="m7 7 3 3-3 3-3-3ZM173 7l3 3-3 3-3-3Z" />
          </svg>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
          <button type="button" onClick={onClose} aria-label="关闭" className="panel-close">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13" /></svg>
          </button>
        </header>
        <div className="panel-content thin-scroll">{children}</div>
      </section>
    </Modal>
  )
}

export function PrimaryButton({ children, className = '', ...rest }) {
  return <button {...rest} className={`panel-primary ${className}`}>{children}</button>
}

export function GhostButton({ children, className = '', ...rest }) {
  return <button {...rest} className={`panel-ghost ${className}`}>{children}</button>
}

export default Panel
