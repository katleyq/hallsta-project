import { isInstalled, readiness, roomLabel, useProjectData } from '../store';
import { downloadCSV, pct, today } from '../util';
import { Badge, Card, Icon, PageHeader, Progress } from '../components/ui';

export default function Reports() {
  const { project, rooms, items, inspections, issues, roomById } = useProjectData();

  const summary = rooms.map((r) => {
    const its = items.filter((i) => i.roomId === r.id);
    const ins = inspections.filter((i) => i.roomId === r.id);
    const decided = ins.filter((i) => i.result !== 'Pending');
    const openIss = issues.filter((i) => i.roomId === r.id && i.status !== 'Closed').length;
    const ready = readiness(r);
    const verified = its.filter((i) => i.status === 'Verified').length;
    const closeoutReady = ready === 1 && openIss === 0 && verified === its.length && decided.every((i) => i.result === 'Pass') && decided.length === ins.length;
    return { room: r, its, ins, decided, openIss, ready, verified, closeoutReady };
  });

  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const stamp = today();
  const room = (id) => roomLabel(roomById[id]);

  const exports = [
    ['Room close-out summary', 'closeout', () =>
      summary.map((s) => ({
        floor: s.room.floor,
        room: s.room.number,
        name: s.room.name,
        readiness: pct(s.ready),
        ffe_installed: s.its.filter(isInstalled).length,
        ffe_verified: s.verified,
        ffe_total: s.its.length,
        inspections_passed: s.decided.filter((i) => i.result === 'Pass').length,
        inspections_total: s.ins.length,
        open_issues: s.openIss,
        closeout_ready: s.closeoutReady ? 'Yes' : 'No',
      }))],
    ['Inspections & observations', 'inspections', () =>
      inspections.map(({ number, kind, title, discipline, roomId, inspector, date, result, notes }) => ({ number, kind, title, discipline, location: room(roomId), inspector, date, result, notes }))],
    ['FF&E register', 'ffe', () =>
      items.map(({ tag, description, category, vendor, roomId, status, due }) => ({ tag, description, category, vendor, room: room(roomId), status, need_by: due }))],
    ['Issue log', 'issues', () =>
      issues.map(({ number, title, roomId, priority, status, assignee, created, due }) => ({ number, title, location: room(roomId), priority, status, assignee, created, due }))],
  ];

  const ready = summary.filter((s) => s.closeoutReady).length;

  return (
    <>
      <PageHeader title="Reports & close-out" subtitle={`${project.name} · generated ${stamp}`}>
        <button className="btn" onClick={() => window.print()}>
          <Icon name="print" size={16} /> Print
        </button>
      </PageHeader>

      <div className="exports no-print">
        {exports.map(([label, key, rows]) => (
          <button key={key} className="export-card" onClick={() => downloadCSV(`${slug}-${key}-${stamp}.csv`, rows())}>
            <Icon name="download" />
            <span>
              <b>{label}</b>
              <small>Export CSV</small>
            </span>
          </button>
        ))}
      </div>

      <Card
        title="Room close-out status"
        action={<span className="muted">{ready} of {rooms.length} rooms ready for turnover</span>}
      >
        <div className="table-wrap flat">
          <table className="table">
            <thead>
              <tr>
                <th>Room</th>
                <th>Floor</th>
                <th style={{ width: 160 }}>Checklist</th>
                <th>FF&E verified</th>
                <th>Inspections passed</th>
                <th>Open issues</th>
                <th>Close-out</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((s) => (
                <tr key={s.room.id}>
                  <td>{roomLabel(s.room)}</td>
                  <td className="muted">{s.room.floor}</td>
                  <td>
                    <div className="inline-progress">
                      <Progress value={s.ready} />
                      <span>{pct(s.ready)}</span>
                    </div>
                  </td>
                  <td>{s.verified}/{s.its.length}</td>
                  <td>{s.decided.filter((i) => i.result === 'Pass').length}/{s.ins.length}</td>
                  <td className={s.openIss ? 't-bad' : ''}>{s.openIss}</td>
                  <td>{s.closeoutReady ? <Badge tone="ok">Ready</Badge> : <Badge tone="muted">Not ready</Badge>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
