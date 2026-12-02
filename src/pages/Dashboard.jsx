import { Link } from 'react-router-dom';
import { isInstalled, readiness, roomLabel, useProjectData } from '../store';
import { DISCIPLINES, FFE_STAGES } from '../seed';
import { addDays, fmtDate, pct, today } from '../util';
import { Badge, Card, Kpi, PageHeader, Progress } from '../components/ui';
import { Donut, HBars, StackBar, WeekColumns } from '../components/Charts';

export default function Dashboard() {
  const { project, rooms, items, inspections, issues, roomById } = useProjectData();
  const t = today();

  const decided = inspections.filter((i) => i.result !== 'Pending');
  const passRate = decided.length ? decided.filter((i) => i.result === 'Pass').length / decided.length : 0;
  const pending = inspections.length - decided.length;
  const open = issues.filter((i) => i.status !== 'Closed');
  const overdue = open.filter((i) => i.due < t);
  const avgReady = rooms.length ? rooms.reduce((s, r) => s + readiness(r), 0) / rooms.length : 0;
  const roomsReady = rooms.filter((r) => readiness(r) === 1).length;
  const installed = items.filter(isInstalled).length;

  const byDiscipline = DISCIPLINES.map((d) => {
    const list = decided.filter((i) => i.discipline === d);
    const value = list.length ? list.filter((i) => i.result === 'Pass').length / list.length : 0;
    return { label: d, value, n: list.length, tone: value >= 0.8 ? 'ok' : value >= 0.6 ? 'warn' : 'bad' };
  }).filter((d) => d.n);

  const weeks = Array.from({ length: 8 }, (_, k) => {
    const end = addDays(-7 * (7 - k));
    const start = addDays(-7 * (8 - k));
    const list = decided.filter((i) => i.date > start && i.date <= end);
    return {
      label: fmtDate(end),
      pass: list.filter((i) => i.result === 'Pass').length,
      fail: list.filter((i) => i.result === 'Fail').length,
    };
  });

  const floors = project.floors.map((f) => {
    const rs = rooms.filter((r) => r.floor === f.id);
    return { label: f.name, value: rs.length ? rs.reduce((s, r) => s + readiness(r), 0) / rs.length : 0 };
  });

  const recent = [...inspections].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const hot = open
    .filter((i) => i.priority === 'Critical' || i.priority === 'High')
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 6);

  return (
    <>
      <PageHeader title="Project dashboard" subtitle={project.name} />

      <div className="kpis">
        <Link to="/quality"><Kpi label="Inspection pass rate" value={pct(passRate)} sub={`${decided.length} decided · ${pending} pending`} tone={passRate >= 0.8 ? 'ok' : 'warn'} /></Link>
        <Link to="/issues"><Kpi label="Open issues" value={open.length} sub={`${overdue.length} overdue`} tone={overdue.length ? 'bad' : 'ok'} /></Link>
        <Link to="/map"><Kpi label="Room readiness" value={pct(avgReady)} sub={`${roomsReady} of ${rooms.length} rooms turnover-ready`} /></Link>
        <Link to="/activation"><Kpi label="FF&E installed" value={pct(items.length ? installed / items.length : 0)} sub={`${installed} of ${items.length} items`} /></Link>
      </div>

      <div className="grid-3">
        <Card title="Quality at a glance">
          <div className="donut-row">
            <Donut value={passRate} label="first-time pass" />
            <ul className="mini-stats">
              <li><b>{inspections.filter((i) => i.kind === 'Inspection').length}</b> inspections</li>
              <li><b>{inspections.filter((i) => i.kind === 'Observation').length}</b> observations</li>
              <li><b className="t-bad">{decided.filter((i) => i.result === 'Fail').length}</b> failed</li>
            </ul>
          </div>
        </Card>
        <Card title="Pass / fail by week">
          <WeekColumns weeks={weeks} />
        </Card>
        <Card title="Pass rate by discipline">
          <HBars data={byDiscipline} />
        </Card>
      </div>

      <div className="grid-2">
        <Card title="FF&E activation pipeline" action={<Link className="link" to="/activation">Open tracker →</Link>}>
          <StackBar segments={FFE_STAGES.map((s) => ({ label: s, value: items.filter((i) => i.status === s).length }))} />
          <div className="divider" />
          <HBars
            data={['Medical Equipment', 'IT', 'Furniture'].map((c) => {
              const list = items.filter((i) => i.category === c);
              return { label: c, value: list.length ? list.filter(isInstalled).length / list.length : 0, n: list.length };
            })}
          />
        </Card>
        <Card title="Milestones">
          <ul className="milestones">
            {project.milestones.map((m) => (
              <li key={m.id}>
                <div className="ms-top">
                  <span>{m.name}</span>
                  <span className={m.date < t && m.progress < 1 ? 't-bad' : 'muted'}>{fmtDate(m.date)}</span>
                </div>
                <Progress value={m.progress} />
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid-3">
        <Card title="Readiness by floor" action={<Link className="link" to="/map">Map →</Link>}>
          <HBars data={floors} />
        </Card>
        <Card title="Recent inspections" className="span-2">
          <div className="scroll-x"><table className="table compact">
            <tbody>
              {recent.map((i) => (
                <tr key={i.id}>
                  <td className="mono">{i.number}</td>
                  <td>{i.title}</td>
                  <td className="muted">{roomLabel(roomById[i.roomId])}</td>
                  <td className="muted">{fmtDate(i.date)}</td>
                  <td><Badge>{i.result}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        </Card>
      </div>

      <Card title="High-priority open issues" action={<Link className="link" to="/issues">All issues →</Link>}>
        <div className="scroll-x"><table className="table compact">
          <tbody>
            {hot.map((i) => (
              <tr key={i.id}>
                <td className="mono">{i.number}</td>
                <td>{i.title}</td>
                <td className="muted">{roomLabel(roomById[i.roomId])}</td>
                <td>{i.assignee}</td>
                <td className={i.due < t ? 't-bad' : 'muted'}>Due {fmtDate(i.due)}</td>
                <td><Badge>{i.priority}</Badge></td>
              </tr>
            ))}
            {!hot.length && (
              <tr><td className="muted">No high-priority issues open. 🎉</td></tr>
            )}
          </tbody>
        </table></div>
      </Card>
    </>
  );
}
