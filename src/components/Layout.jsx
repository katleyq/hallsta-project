import { NavLink, Outlet } from 'react-router-dom';
import { useProjectData, useStore } from '../store';
import { Icon } from './ui';

const NAV = [
  ['/', 'Dashboard', 'grid'],
  ['/quality', 'Quality (QC)', 'check'],
  ['/activation', 'FF&E Activation', 'box'],
  ['/map', 'Readiness Map', 'map'],
  ['/issues', 'Issues', 'alert'],
  ['/reports', 'Reports & Close-out', 'file'],
];

export default function Layout() {
  const { state, dispatch } = useStore();
  const { project } = useProjectData();
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="var(--side-accent)" />
            <path d="M11 4.5h6a1 1 0 0 1 1 1V10h4.5a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H18v4.5a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V18H5.5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1H10V5.5a1 1 0 0 1 1-1z" fill="var(--navy)" />
            <path d="M10.2 14.3l2.6 2.6 5-5.2" stroke="var(--side-accent)" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>HALLSTA</span>
        </div>
        <nav>
          {NAV.map(([to, label, icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              <Icon name={icon} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button
            className="btn ghost-dark sm"
            onClick={() => {
              if (window.confirm('Reset all demo data? Your changes will be lost.')) dispatch({ type: 'reset' });
            }}
          >
            Reset demo data
          </button>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div className="project-pick">
            <span className="eyebrow">Project</span>
            <select value={state.projectId} onChange={(e) => dispatch({ type: 'setProject', id: e.target.value })}>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="proj-meta">
            {project.client} · {project.location} · GC: {project.gc}
          </div>
          <span className="spacer" />
          <div className="avatar" title="Dana Whitfield — Quality Manager">DW</div>
        </header>
        <main className="content" key={state.projectId}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
