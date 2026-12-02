import { useMemo, useState } from 'react';
import { nextNumber, roomLabel, useProjectData, useStore } from '../store';
import { ISSUE_STATUSES, PRIORITIES, TEAM } from '../seed';
import { addDays, fmtDate, initials, today, uid } from '../util';
import { Badge, Empty, FormModal, Icon, PageHeader, Search, Select } from '../components/ui';

export default function Issues() {
  const { state, dispatch } = useStore();
  const { issues, rooms, roomById, project } = useProjectData();
  const [view, setView] = useState('board');
  const [priority, setPriority] = useState('All');
  const [assignee, setAssignee] = useState('All');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const t = today();

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    const rank = Object.fromEntries(PRIORITIES.map((p, i) => [p, i]));
    return issues
      .filter((i) => priority === 'All' || i.priority === priority)
      .filter((i) => assignee === 'All' || i.assignee === assignee)
      .filter((i) => !needle || `${i.number} ${i.title} ${roomLabel(roomById[i.roomId])}`.toLowerCase().includes(needle))
      .sort((a, b) => rank[a.priority] - rank[b.priority] || a.due.localeCompare(b.due));
  }, [issues, priority, assignee, q, roomById]);

  const move = (id, status) => {
    const issue = issues.find((i) => i.id === id);
    if (issue && issue.status !== status) dispatch({ type: 'upsert', coll: 'issues', record: { ...issue, status } });
  };

  const fields = [
    { name: 'title', label: 'Title', required: true, full: true },
    { name: 'roomId', label: 'Location', type: 'select', options: rooms.map((r) => ({ value: r.id, label: roomLabel(r) })) },
    { name: 'priority', label: 'Priority', type: 'select', options: PRIORITIES },
    { name: 'status', label: 'Status', type: 'select', options: ISSUE_STATUSES },
    { name: 'assignee', label: 'Assignee', type: 'select', options: TEAM },
    { name: 'due', label: 'Due date', type: 'date' },
    { name: 'description', label: 'Description', type: 'textarea', full: true },
  ];

  return (
    <>
      <PageHeader title="Issues" subtitle="Deficiencies and punch items, from open to closed">
        <div className="tabs">
          <button className={view === 'board' ? 'active' : ''} onClick={() => setView('board')}>Board</button>
          <button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>List</button>
        </div>
        <button
          className="btn primary"
          onClick={() =>
            setEditing({ title: '', roomId: rooms[0]?.id, priority: 'Medium', status: 'Open', assignee: TEAM[0], due: addDays(7), description: '' })
          }
        >
          <Icon name="plus" size={16} /> New issue
        </button>
      </PageHeader>

      <div className="toolbar">
        <Select value={priority} onChange={setPriority} options={PRIORITIES} all="All priorities" />
        <Select value={assignee} onChange={setAssignee} options={TEAM} all="All assignees" />
        <Search value={q} onChange={setQ} placeholder="Search issues…" />
      </div>

      {view === 'board' ? (
        <div className="board">
          {ISSUE_STATUSES.map((s) => {
            const col = rows.filter((i) => i.status === s);
            return (
              <div
                key={s}
                className={`board-col${dragOver === s ? ' over' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(s);
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  move(e.dataTransfer.getData('text/plain'), s);
                  setDragOver(null);
                }}
              >
                <header>
                  <Badge>{s}</Badge>
                  <span className="muted">{col.length}</span>
                </header>
                {col.map((i) => (
                  <article
                    key={i.id}
                    className={`issue-card p-${i.priority.toLowerCase()}`}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', i.id)}
                    onClick={() => setEditing(i)}
                  >
                    <div className="issue-top">
                      <span className="mono muted">{i.number}</span>
                      <Badge>{i.priority}</Badge>
                    </div>
                    <p>{i.title}</p>
                    <div className="issue-meta">
                      <span>{roomLabel(roomById[i.roomId])}</span>
                      <span className={i.due < t && i.status !== 'Closed' ? 't-bad' : ''}>{fmtDate(i.due)}</span>
                      <span className="avatar xs" title={i.assignee}>{initials(i.assignee)}</span>
                    </div>
                  </article>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>No.</th><th>Title</th><th>Location</th><th>Priority</th><th>Assignee</th><th>Due</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id} className="clickable" onClick={() => setEditing(i)}>
                  <td className="mono">{i.number}</td>
                  <td>{i.title}</td>
                  <td>{roomLabel(roomById[i.roomId])}</td>
                  <td><Badge>{i.priority}</Badge></td>
                  <td className="muted">{i.assignee}</td>
                  <td className={i.due < t && i.status !== 'Closed' ? 't-bad nowrap' : 'muted nowrap'}>{fmtDate(i.due)}</td>
                  <td><Badge>{i.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <Empty>No issues match these filters.</Empty>}
        </div>
      )}

      {editing && (
        <FormModal
          title={editing.id ? `${editing.number} — edit` : 'New issue'}
          fields={fields}
          initial={editing}
          onSave={(v) => {
            dispatch({
              type: 'upsert',
              coll: 'issues',
              record: v.id ? v : { ...v, id: uid(), projectId: project.id, number: nextNumber(state.issues, 'ISS'), created: today() },
            });
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
          onDelete={
            editing.id
              ? () => {
                  dispatch({ type: 'remove', coll: 'issues', id: editing.id });
                  setEditing(null);
                }
              : null
          }
        />
      )}
    </>
  );
}
