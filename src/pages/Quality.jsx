import { useMemo, useState } from 'react';
import { nextNumber, roomLabel, useProjectData, useStore } from '../store';
import { DISCIPLINES, RESULTS, TEAM } from '../seed';
import { addDays, fmtDate, pct, today, uid } from '../util';
import { Badge, Empty, FormModal, Icon, Kpi, PageHeader, Search, Select } from '../components/ui';

export default function Quality() {
  const { state, dispatch } = useStore();
  const { inspections, rooms, roomById, project } = useProjectData();
  const [kind, setKind] = useState('All');
  const [discipline, setDiscipline] = useState('All');
  const [result, setResult] = useState('All');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return inspections
      .filter((i) => kind === 'All' || i.kind === kind)
      .filter((i) => discipline === 'All' || i.discipline === discipline)
      .filter((i) => result === 'All' || i.result === result)
      .filter((i) => !needle || `${i.number} ${i.title} ${i.inspector} ${roomLabel(roomById[i.roomId])}`.toLowerCase().includes(needle))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [inspections, kind, discipline, result, q, roomById]);

  const decided = rows.filter((i) => i.result !== 'Pending');
  const passed = decided.filter((i) => i.result === 'Pass').length;

  const fields = [
    { name: 'kind', label: 'Type', type: 'select', options: ['Inspection', 'Observation'] },
    { name: 'result', label: 'Result', type: 'select', options: RESULTS },
    { name: 'title', label: 'Title', required: true, full: true },
    { name: 'discipline', label: 'Discipline', type: 'select', options: DISCIPLINES },
    { name: 'roomId', label: 'Location', type: 'select', options: rooms.map((r) => ({ value: r.id, label: roomLabel(r) })) },
    { name: 'inspector', label: 'Inspector', type: 'select', options: TEAM },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'notes', label: 'Notes', type: 'textarea', full: true },
  ];

  const save = (v) => {
    const record = v.id
      ? v
      : { ...v, id: uid(), projectId: project.id, number: nextNumber(state.inspections, v.kind === 'Observation' ? 'OBS' : 'INS') };
    dispatch({ type: 'upsert', coll: 'inspections', record });
    setEditing(null);
  };

  const setResultFor = (i, r) => dispatch({ type: 'upsert', coll: 'inspections', record: { ...i, result: r } });

  const createIssue = (i) => {
    const id = uid();
    dispatch({
      type: 'upsert',
      coll: 'issues',
      record: {
        id,
        projectId: project.id,
        number: nextNumber(state.issues, 'ISS'),
        title: `Correct: ${i.title}`,
        roomId: i.roomId,
        priority: 'High',
        status: 'Open',
        assignee: TEAM[3],
        created: today(),
        due: addDays(7),
        description: `Raised from failed ${i.kind.toLowerCase()} ${i.number}.`,
        source: i.number,
      },
    });
    dispatch({ type: 'upsert', coll: 'inspections', record: { ...i, issueId: id } });
  };

  return (
    <>
      <PageHeader title="Quality control" subtitle="Inspections and observations, with pass-rate tracking">
        <button
          className="btn primary"
          onClick={() =>
            setEditing({ kind: 'Inspection', result: 'Pending', title: '', discipline: DISCIPLINES[0], roomId: rooms[0]?.id, inspector: TEAM[0], date: today(), notes: '' })
          }
        >
          <Icon name="plus" size={16} /> New record
        </button>
      </PageHeader>

      <div className="kpis">
        <Kpi label="Records in view" value={rows.length} />
        <Kpi label="Passed" value={passed} tone="ok" />
        <Kpi label="Failed" value={decided.length - passed} tone="bad" />
        <Kpi label="Pass rate" value={pct(decided.length ? passed / decided.length : null)} sub={`${rows.length - decided.length} pending`} />
      </div>

      <div className="toolbar">
        <div className="tabs">
          {['All', 'Inspection', 'Observation'].map((k) => (
            <button key={k} className={kind === k ? 'active' : ''} onClick={() => setKind(k)}>
              {k === 'All' ? 'All' : `${k}s`}
            </button>
          ))}
        </div>
        <Select value={discipline} onChange={setDiscipline} options={DISCIPLINES} all="All disciplines" />
        <Select value={result} onChange={setResult} options={RESULTS} all="All results" />
        <Search value={q} onChange={setQ} placeholder="Search number, title, room…" />
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>No.</th>
              <th>Type</th>
              <th>Title</th>
              <th>Discipline</th>
              <th>Location</th>
              <th>Inspector</th>
              <th>Date</th>
              <th>Result</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="clickable" onClick={() => setEditing(i)}>
                <td className="mono">{i.number}</td>
                <td><Badge>{i.kind}</Badge></td>
                <td>{i.title}</td>
                <td className="muted">{i.discipline}</td>
                <td>{roomLabel(roomById[i.roomId])}</td>
                <td className="muted">{i.inspector}</td>
                <td className="muted nowrap">{fmtDate(i.date)}</td>
                <td><Badge>{i.result}</Badge></td>
                <td className="row-actions" onClick={(e) => e.stopPropagation()}>
                  {i.result === 'Pending' && (
                    <>
                      <button className="btn sm ok" onClick={() => setResultFor(i, 'Pass')}>Pass</button>
                      <button className="btn sm danger" onClick={() => setResultFor(i, 'Fail')}>Fail</button>
                    </>
                  )}
                  {i.result === 'Fail' &&
                    (i.issueId ? (
                      <span className="muted small">Issue raised</span>
                    ) : (
                      <button className="btn sm" onClick={() => createIssue(i)}>Raise issue</button>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty>No records match these filters.</Empty>}
      </div>

      {editing && (
        <FormModal
          title={editing.id ? `${editing.number} — edit` : 'New inspection / observation'}
          fields={fields}
          initial={editing}
          onSave={save}
          onClose={() => setEditing(null)}
          onDelete={
            editing.id
              ? () => {
                  dispatch({ type: 'remove', coll: 'inspections', id: editing.id });
                  setEditing(null);
                }
              : null
          }
        />
      )}
    </>
  );
}
