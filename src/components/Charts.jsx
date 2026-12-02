import { pct } from '../util';

export function Donut({ value, size = 132, label }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size}>
        <circle cx="60" cy="60" r={r} className="donut-track" />
        <circle
          cx="60"
          cy="60"
          r={r}
          className="donut-fill"
          strokeDasharray={`${c * value} ${c}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="donut-center">
        <strong>{pct(value)}</strong>
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}

export function HBars({ data, format = pct }) {
  return (
    <div className="hbars">
      {data.map((d) => (
        <div className="hbar-row" key={d.label}>
          <span className="hbar-label">{d.label}</span>
          <div className="hbar-track">
            <div className={`hbar-fill ${d.tone || ''}`} style={{ width: `${Math.max(0, Math.min(1, d.value)) * 100}%` }} />
          </div>
          <span className="hbar-value">
            {format(d.value)}
            {d.n != null && <small> · {d.n}</small>}
          </span>
        </div>
      ))}
    </div>
  );
}

export function StackBar({ segments }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div>
      <div className="stack">
        {segments.map((s, i) =>
          s.value ? (
            <div
              key={s.label}
              className={`stack-seg s${i}`}
              style={{ width: `${(s.value / total) * 100}%` }}
              title={`${s.label}: ${s.value}`}
            />
          ) : null
        )}
      </div>
      <div className="legend">
        {segments.map((s, i) => (
          <span key={s.label}>
            <i className={`swatch s${i}`} />
            {s.label} <b>{s.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

export function WeekColumns({ weeks }) {
  const max = Math.max(1, ...weeks.map((w) => w.pass + w.fail));
  return (
    <div>
      <div className="cols">
        {weeks.map((w) => (
          <div className="col" key={w.label} title={`${w.label}: ${w.pass} pass, ${w.fail} fail`}>
            <div className="col-stack">
              <div className="col-fail" style={{ height: `${(w.fail / max) * 100}%` }} />
              <div className="col-pass" style={{ height: `${(w.pass / max) * 100}%` }} />
            </div>
            <span>{w.label}</span>
          </div>
        ))}
      </div>
      <div className="legend">
        <span><i className="swatch pass" />Pass</span>
        <span><i className="swatch fail" />Fail</span>
      </div>
    </div>
  );
}
