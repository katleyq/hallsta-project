import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { seed } from './seed';
import { today } from './util';

const KEY = 'hallsta-state-v1';
const LEGACY_KEY = 'plumbline-state-v1'; // pre-rename key; read as a fallback so existing data carries over
const StoreCtx = createContext(null);

function reducer(state, a) {
  switch (a.type) {
    case 'setProject':
      return { ...state, projectId: a.id };
    case 'upsert': {
      const list = state[a.coll];
      const exists = list.some((r) => r.id === a.record.id);
      return {
        ...state,
        [a.coll]: exists
          ? list.map((r) => (r.id === a.record.id ? { ...r, ...a.record } : r))
          : [a.record, ...list],
      };
    }
    case 'upsertMany': {
      const byId = Object.fromEntries(a.records.map((r) => [r.id, r]));
      return { ...state, [a.coll]: state[a.coll].map((r) => (byId[r.id] ? { ...r, ...byId[r.id] } : r)) };
    }
    case 'remove':
      return { ...state, [a.coll]: state[a.coll].filter((r) => r.id !== a.id) };
    case 'toggleCheck':
      return {
        ...state,
        rooms: state.rooms.map((r) =>
          r.id !== a.roomId
            ? r
            : {
                ...r,
                checklist: r.checklist.map((c) =>
                  c.id === a.checkId ? { ...c, done: !c.done, doneAt: c.done ? null : today() } : c
                ),
              }
        ),
      };
    case 'reset':
      return seed();
    default:
      return state;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore */
  }
  return seed();
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);
  return <StoreCtx.Provider value={{ state, dispatch }}>{children}</StoreCtx.Provider>;
}

export const useStore = () => useContext(StoreCtx);

export function useProjectData() {
  const { state } = useStore();
  return useMemo(() => {
    const pid = state.projectId;
    const of = (list) => list.filter((r) => r.projectId === pid);
    const rooms = of(state.rooms);
    return {
      project: state.projects.find((p) => p.id === pid),
      rooms,
      items: of(state.items),
      inspections: of(state.inspections),
      issues: of(state.issues),
      roomById: Object.fromEntries(rooms.map((r) => [r.id, r])),
    };
  }, [state]);
}

export function nextNumber(list, prefix) {
  const max = list.reduce((m, r) => Math.max(m, parseInt(String(r.number).split('-')[1], 10) || 0), 0);
  return `${prefix}-${String(max + 1).padStart(4, '0')}`;
}

export const readiness = (room) => room.checklist.filter((c) => c.done).length / room.checklist.length;
export const roomLabel = (room) => (room ? `${room.number} · ${room.name}` : '—');
export const isInstalled = (item) => item.status === 'Installed' || item.status === 'Verified';
