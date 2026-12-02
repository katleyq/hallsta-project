import { useMemo, useState } from 'react';
import { roomLabel, useProjectData, useStore } from '../store';
import { FFE_CATEGORIES, FFE_STAGES } from '../seed';
import { addDays, fmtDate, today, uid } from '../util';
import { Badge, Empty, FormModal, Icon, PageHeader, Search, Select } from '../components/ui';

const DONE = new Set(['Installed', 'Verified']);

export default function Activation() {
  const { dispatch } = useStore();
  const { items, rooms, roomById, project } = useProjectData();
  const [stage, setStage] = useState('All');
  const [category, setCategory] = useState('All');
  const [room, setRoom] = useState('All');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(() => new Set());
  const [editing, setEditing] = useState(null);
  const t = today();

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return items
      .filter((i) => stage === 'All' || i.status === stage)
      .filter((i) => category === 'All' || i.category === category)
      .filter((i) => room === 'All' || i.roomId === room)
      .filter((i) => !needle || `${i.tag} ${i.description} ${i.vendor}`.toLowerCase().includes(needle))
      .sort((a, b) => a.tag.localeCompare(b.tag));
  }, [items, stage, category, room, q]);

  const advance = (list) => {
    const records = list
      .filter((i) => i.status !== 'Verified')
      .map((i) => ({ ...i, status: FFE_STAGES[FFE_STAGES.indexOf(i.status) + 1] }));
    dispatch({ type: 'upsertMany', coll: 'items', records });
  };

  const toggle = (id) =>
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const roomOptions = rooms.map((r) => ({ value: r.id, label: roomLabel(r) }));

  const fields = [
    { name: 'tag', label: 'Tag', required: true },
    { name: 'category', label: 'Category', type: 'select', options: FFE_CATEGORIES },
    { name: 'description', label: 'Description', required: true, full: true },
    { name: 'vendor', label: 'Vendor' },
    { name: 'roomId', label: 'Room', type: 'select', options: roomOptions },
    { name: 'status', label: 'Status', type: 'select', options: FFE_STAGES },
    { name: 'due', label: 'Need-by date', type: 'date' },
  ];

  return (
    <>
      <PageHeader title="FF&E activation" subtitle="Track furniture, fixtures & equipment from order to verified install">
        <button
          className="btn primary"
          onClick={() =>
            setEditing({ tag: '', category: FFE_CATEGORIES[0], description: '', vendor: '', roomId: rooms[0]?.id, status: 'Ordered', due: addDays(30) })
          }
        >
          <Icon name="plus" size={16} /> Add item
        </button>
      </PageHeader>

      <div className="pipeline">
        {FFE_STAGES.map((s, idx) => (
          <button key={s} className={`stage s${idx}${stage === s ? ' active' : ''}`} onClick={() => setStage(stage === s ? 'All' : s)}>
            <b>{items.filter((i) => i.status === s).length}</b>
            <span>{s}</span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <Select value={category} onChange={setCategory} options={FFE_CATEGORIES} all="All categories" />
        <Select value={room} onChange={setRoom} options={roomOptions} all="All rooms" />
        <Search value={q} onChange={setQ} placeholder="Search tag, description, vendor…" />
        {stage !== 'All' && (
          <button className="btn ghost sm" onClick={() => setStage('All')}>
            Clear stage: {stage} ✕
          </button>
        )}
      </div>

      {selected.size > 0 && (
        <div className="bulkbar">
          <span>{selected.size} selected</span>
          <button className="btn primary sm" onClick={() => { advance(items.filter((i) => selected.has(i.id))); setSelected(new Set()); }}>
            Advance to next stage <Icon name="arrow" size={14} />
          </button>
          <button className="btn ghost sm" onClick={() => setSelected(new Set())}>Clear</button>
        </div>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th className="cb">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))}
                  aria-label="Select all"
                />
              </th>
              <th>Tag</th>
              <th>Description</th>
              <th>Category</th>
              <th>Vendor</th>
              <th>Room</th>
              <th>Need by</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const late = i.due < t && !DONE.has(i.status);
              return (
                <tr key={i.id} className={selected.has(i.id) ? 'selected' : ''}>
                  <td className="cb"><input type="checkbox" checked={selected.has(i.id)} onChange={() => toggle(i.id)} aria-label={`Select ${i.tag}`} /></td>
                  <td className="mono"><button className="linkish" onClick={() => setEditing(i)}>{i.tag}</button></td>
                  <td>{i.description}</td>
                  <td className="muted">{i.category}</td>
                  <td className="muted">{i.vendor}</td>
                  <td>{roomLabel(roomById[i.roomId])}</td>
                  <td className={late ? 't-bad nowrap' : 'muted nowrap'}>{fmtDate(i.due)}{late && ' · late'}</td>
                  <td><Badge>{i.status}</Badge></td>
                  <td className="row-actions">
                    {i.status !== 'Verified' && (
                      <button className="btn sm" onClick={() => advance([i])} title={`Move to ${FFE_STAGES[FFE_STAGES.indexOf(i.status) + 1]}`}>
                        {FFE_STAGES[FFE_STAGES.indexOf(i.status) + 1]} <Icon name="arrow" size={12} />
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <Empty>No items match these filters.</Empty>}
      </div>

      {editing && (
        <FormModal
          title={editing.id ? `${editing.tag} — edit` : 'Add FF&E item'}
          fields={fields}
          initial={editing}
          onSave={(v) => {
            dispatch({ type: 'upsert', coll: 'items', record: v.id ? v : { ...v, id: uid(), projectId: project.id } });
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
          onDelete={
            editing.id
              ? () => {
                  dispatch({ type: 'remove', coll: 'items', id: editing.id });
                  setEditing(null);
                }
              : null
          }
        />
      )}
    </>
  );
}
