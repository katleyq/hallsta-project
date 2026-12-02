import { useState } from 'react';
import { isInstalled, readiness, useProjectData, useStore } from '../store';
import { PLAN } from '../seed';
import { fmtDate, pct } from '../util';
import { Badge, Card, PageHeader, Progress } from '../components/ui';

const MODES = {
  readiness: {
    label: 'Room readiness',
    legend: [['bad', '< 35%'], ['warn', '35–59%'], ['info', '60–99%'], ['ok', 'Ready']],
  },
  issues: {
    label: 'Open issues',
    legend: [['ok', 'None'], ['warn', '1 open'], ['bad', '2+ open']],
  },
  ffe: {
    label: 'FF&E installed',
    legend: [['bad', '< 35%'], ['warn', '35–59%'], ['info', '60–99%'], ['ok', 'All installed']],
  },
};

const scaleTone = (v) => (v >= 1 ? 'ok' : v >= 0.6 ? 'info' : v >= 0.35 ? 'warn' : 'bad');

export default function ReadinessMap() {
  const { dispatch } = useStore();
  const { project, rooms, items, issues, inspections } = useProjectData();
  const [floor, setFloor] = useState(project.floors[0].id);
  const [mode, setMode] = useState('readiness');
  const [selectedId, setSelectedId] = useState(null);

  const floorRooms = rooms.filter((r) => r.floor === floor);
  const selected = rooms.find((r) => r.id === selectedId) || null;

  const metric = (r) => {
    if (mode === 'readiness') {
      const v = readiness(r);
      return { tone: scaleTone(v), text: pct(v) };
    }
    if (mode === 'issues') {
      const n = issues.filter((i) => i.roomId === r.id && i.status !== 'Closed').length;
      return { tone: n === 0 ? 'ok' : n === 1 ? 'warn' : 'bad', text: `${n} open` };
    }
    const list = items.filter((i) => i.roomId === r.id);
    const v = list.length ? list.filter(isInstalled).length / list.length : 1;
    return { tone: scaleTone(v), text: `${list.filter(isInstalled).length}/${list.length}` };
  };

  return (
    <>
      <PageHeader title="Readiness map" subtitle="Interactive floor plan — click a room to update its turnover checklist">
        <div className="tabs">
          {Object.entries(MODES).map(([k, m]) => (
            <button key={k} className={mode === k ? 'active' : ''} onClick={() => setMode(k)}>
              {m.label}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="map-layout">
        <Card
          title={
            <div className="tabs">
              {project.floors.map((f) => (
                <button key={f.id} className={floor === f.id ? 'active' : ''} onClick={() => { setFloor(f.id); setSelectedId(null); }}>
                  {f.name}
                </button>
              ))}
            </div>
          }
        >
          <div className="plan-wrap">
            <svg viewBox={`0 0 ${PLAN.width} ${PLAN.height}`} className="plan" role="img" aria-label="Floor plan">
              <rect x="10" y="10" width={PLAN.width - 20} height={PLAN.height - 20} className="plan-shell" />
              <rect x="20" y={PLAN.corridor.y} width={PLAN.width - 40} height={PLAN.corridor.h} className="plan-corridor" />
              <text x={PLAN.width / 2} y={PLAN.corridor.y + 35} className="plan-corridor-label" textAnchor="middle">
                CORRIDOR
              </text>
              {floorRooms.map((r) => {
                const m = metric(r);
                return (
                  <g
                    key={r.id}
                    className={`plan-room ${m.tone}${selectedId === r.id ? ' selected' : ''}`}
                    onClick={() => setSelectedId(r.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${r.number} ${r.name}: ${m.text}`}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedId(r.id)}
                  >
                    <rect x={r.x + 4} y={r.y + 4} width={r.w - 8} height={r.h - 8} rx="6" />
                    <text x={r.x + 18} y={r.y + 40} className="plan-num">{r.number}</text>
                    <text x={r.x + 18} y={r.y + 66} className="plan-name">{r.name}</text>
                    <text x={r.x + 18} y={r.y + r.h - 22} className="plan-metric">{m.text}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="legend">
            {MODES[mode].legend.map(([tone, label]) => (
              <span key={tone}>
                <i className={`swatch tone-${tone}`} />
                {label}
              </span>
            ))}
          </div>
        </Card>

        <Card className="room-panel" title={selected ? `${selected.number} · ${selected.name}` : 'Room details'}>
          {!selected ? (
            <p className="muted">Select a room on the plan to see its checklist, equipment and open items.</p>
          ) : (
            <RoomDetail
              room={selected}
              items={items.filter((i) => i.roomId === selected.id)}
              issues={issues.filter((i) => i.roomId === selected.id && i.status !== 'Closed')}
              inspections={inspections.filter((i) => i.roomId === selected.id)}
              onToggle={(checkId) => dispatch({ type: 'toggleCheck', roomId: selected.id, checkId })}
            />
          )}
        </Card>
      </div>
    </>
  );
}

function RoomDetail({ room, items, issues, inspections, onToggle }) {
  const v = readiness(room);
  return (
    <div className="room-detail">
      <div className="room-score">
        <strong>{pct(v)}</strong>
        <span>turnover-ready</span>
      </div>
      <Progress value={v} />

      <h4>Turnover checklist</h4>
      <ul className="checklist">
        {room.checklist.map((c) => (
          <li key={c.id}>
            <label>
              <input type="checkbox" checked={c.done} onChange={() => onToggle(c.id)} />
              <span className={c.done ? 'done' : ''}>{c.label}</span>
              {c.doneAt && <small className="muted">{fmtDate(c.doneAt)}</small>}
            </label>
          </li>
        ))}
      </ul>

      <h4>FF&E ({items.filter(isInstalled).length}/{items.length} installed)</h4>
      <ul className="mini-list">
        {items.map((i) => (
          <li key={i.id}>
            <span className="mono">{i.tag}</span>
            <span className="grow">{i.description}</span>
            <Badge>{i.status}</Badge>
          </li>
        ))}
      </ul>

      <h4>Open issues ({issues.length})</h4>
      <ul className="mini-list">
        {issues.map((i) => (
          <li key={i.id}>
            <span className="grow">{i.title}</span>
            <Badge>{i.priority}</Badge>
          </li>
        ))}
        {!issues.length && <li className="muted">None</li>}
      </ul>

      <h4>Inspection history</h4>
      <ul className="mini-list">
        {[...inspections].sort((a, b) => b.date.localeCompare(a.date)).map((i) => (
          <li key={i.id}>
            <span className="muted nowrap">{fmtDate(i.date)}</span>
            <span className="grow">{i.title}</span>
            <Badge>{i.result}</Badge>
          </li>
        ))}
      </ul>
    </div>
  );
}
