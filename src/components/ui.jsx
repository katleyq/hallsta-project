import { useEffect, useState } from 'react';

const TONE = {
  Pass: 'ok',
  Fail: 'bad',
  Pending: 'muted',
  Open: 'bad',
  'In Progress': 'warn',
  'Ready for Review': 'info',
  Closed: 'ok',
  Critical: 'bad-strong',
  High: 'bad',
  Medium: 'warn',
  Low: 'muted',
  Ordered: 'muted',
  Shipped: 'muted',
  Received: 'info',
  'Delivered to Room': 'info',
  Installed: 'ok-soft',
  Verified: 'ok',
  Inspection: 'info',
  Observation: 'violet',
};

export function Badge({ children, tone }) {
  return <span className={`badge ${tone || TONE[children] || 'muted'}`}>{children}</span>;
}

const PATHS = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  check: 'M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h8',
  plus: 'M12 5v14M5 12h14',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  x: 'M18 6L6 18M6 6l12 12',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
};

export function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`card ${className}`}>
      {(title || action) && (
        <header className="card-head">
          <h3>{title}</h3>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, sub, tone }) {
  return (
    <div className={`kpi ${tone || ''}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

export function Progress({ value, tone }) {
  const t = tone || (value >= 1 ? 'ok' : value >= 0.6 ? 'info' : value >= 0.35 ? 'warn' : 'bad');
  return (
    <div className="progress">
      <div className={`progress-fill ${t}`} style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="page-actions">{children}</div>
    </div>
  );
}

export function Search({ value, onChange, placeholder = 'Search…' }) {
  return (
    <label className="search">
      <Icon name="search" size={16} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </label>
  );
}

export function Select({ value, onChange, options, all }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
      {all && <option value="All">{all}</option>}
      {options.map((o) =>
        typeof o === 'string' ? (
          <option key={o} value={o}>{o}</option>
        ) : (
          <option key={o.value} value={o.value}>{o.label}</option>
        )
      )}
    </select>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className={`modal ${wide ? 'wide' : ''}`} onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label={title}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function FormModal({ title, fields, initial, onSave, onClose, onDelete, extra }) {
  const [v, setV] = useState(initial);
  const set = (name, val) => setV((s) => ({ ...s, [name]: val }));
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          onSave(v);
        }}
      >
        {fields.map((f) => (
          <label key={f.name} className={f.full ? 'full' : ''}>
            <span>{f.label}</span>
            {f.type === 'select' ? (
              <select value={v[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)}>
                {f.options.map((o) =>
                  typeof o === 'string' ? (
                    <option key={o} value={o}>{o}</option>
                  ) : (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  )
                )}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea rows={3} value={v[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} />
            ) : (
              <input type={f.type || 'text'} required={f.required} value={v[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} />
            )}
          </label>
        ))}
        {extra}
        <div className="form-actions full">
          {onDelete && (
            <button type="button" className="btn danger" onClick={onDelete}>
              Delete
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn primary">Save</button>
        </div>
      </form>
    </Modal>
  );
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>;
}
