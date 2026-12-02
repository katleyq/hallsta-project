import { addDays, rng } from './util';

export const TEAM = [
  'Dana Whitfield',
  'Marcus Okafor',
  'Priya Raman',
  'Luis Ortega',
  'Hannah Cole',
  'Jamal Reed',
  'Sofia Brandt',
  'Ken Watanabe',
];

export const DISCIPLINES = [
  'Architectural',
  'Mechanical',
  'Electrical',
  'Plumbing',
  'Fire Protection',
  'Medical Gas',
  'Infection Control',
];

export const FFE_STAGES = ['Ordered', 'Shipped', 'Received', 'Delivered to Room', 'Installed', 'Verified'];
export const FFE_CATEGORIES = ['Medical Equipment', 'IT', 'Furniture'];
export const ISSUE_STATUSES = ['Open', 'In Progress', 'Ready for Review', 'Closed'];
export const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
export const RESULTS = ['Pending', 'Pass', 'Fail'];

export const CHECKLIST = [
  'Ceiling grid closed',
  'Paint & finishes complete',
  'Flooring installed',
  'Med gas certified',
  'Power & data tested',
  'FF&E installed',
  'Terminal clean',
  'IOR sign-off',
];

const INSP_TYPES = [
  ['Above-ceiling inspection', 'Mechanical'],
  ['Fire-stopping penetrations', 'Fire Protection'],
  ['Drywall Level 5 finish', 'Architectural'],
  ['Med gas outlet verification', 'Medical Gas'],
  ['Electrical rough-in', 'Electrical'],
  ['Domestic water pressure test', 'Plumbing'],
  ['ICRA barrier check', 'Infection Control'],
  ['Sprinkler head clearance', 'Fire Protection'],
  ['Ductwork pressure test', 'Mechanical'],
  ['Nurse call device test', 'Electrical'],
  ['Sheet flooring seam weld', 'Architectural'],
];

const OBSERVATIONS = [
  ['Missing firestop at duct penetration', 'Fire Protection'],
  ['Damaged ceiling tile', 'Architectural'],
  ['Debris above ceiling', 'Infection Control'],
  ['Unlabeled junction box', 'Electrical'],
  ['Door hardware not per spec', 'Architectural'],
  ['Wall protection not installed', 'Architectural'],
  ['Open seal gap at casework', 'Infection Control'],
  ['Exposed duct insulation', 'Mechanical'],
  ['Floor drain grout cracking', 'Plumbing'],
];

const ISSUE_TITLES = [
  'Outlet faceplate missing',
  'Paint touch-up required at corner guard',
  'Equipment delivered damaged — RMA needed',
  'Data drop not terminated',
  'Ceiling access panel misaligned',
  'Med gas zone valve label incorrect',
  'Casework countertop chipped',
  'Monitor arm mount in wrong location',
  'Door closer adjustment needed',
  'Sink faucet sensor not responding',
  'Missing wall backing for TV mount',
  'Floor transition strip loose',
];

const CATALOG = {
  or: [
    ['Surgical light, dual head', 'Medical Equipment'],
    ['Surgical table', 'Medical Equipment'],
    ['Anesthesia machine', 'Medical Equipment'],
    ['Equipment boom', 'Medical Equipment'],
    ['Integration display 55"', 'IT'],
    ['Wall-mount workstation', 'IT'],
    ['Stainless back table', 'Furniture'],
  ],
  trauma: [
    ['Patient monitor', 'Medical Equipment'],
    ['Defibrillator', 'Medical Equipment'],
    ['Stretcher', 'Medical Equipment'],
    ['Procedure light', 'Medical Equipment'],
    ['Workstation on wheels', 'IT'],
    ['Supply cart', 'Furniture'],
  ],
  exam: [
    ['Exam table', 'Medical Equipment'],
    ['Vital signs monitor', 'Medical Equipment'],
    ['Diagnostic wall set', 'Medical Equipment'],
    ['Wall-mount PC', 'IT'],
    ['Physician stool', 'Furniture'],
    ['Side chair', 'Furniture'],
  ],
  patient: [
    ['Patient bed', 'Medical Equipment'],
    ['Patient monitor', 'Medical Equipment'],
    ['Infusion pump', 'Medical Equipment'],
    ['Patient TV', 'IT'],
    ['Recliner', 'Furniture'],
    ['Overbed table', 'Furniture'],
  ],
  imaging: [
    ['CT scanner', 'Medical Equipment'],
    ['Contrast injector', 'Medical Equipment'],
    ['Reading workstation', 'IT'],
    ['PACS monitor pair', 'IT'],
    ['Lead apron rack', 'Furniture'],
  ],
  support: [
    ['Wire shelving', 'Furniture'],
    ['Blanket warmer', 'Medical Equipment'],
    ['Supply cart', 'Furniture'],
    ['Barcode scanner', 'IT'],
  ],
  it: [
    ['Network rack 42U', 'IT'],
    ['Core switch', 'IT'],
    ['UPS', 'IT'],
    ['Wireless controller', 'IT'],
  ],
  staff: [
    ['Medication dispensing cabinet', 'Medical Equipment'],
    ['Workstation', 'IT'],
    ['Label printer', 'IT'],
    ['Task chair', 'Furniture'],
    ['Nurse station casework seating', 'Furniture'],
  ],
  waiting: [
    ['Lounge seating, 3-seat', 'Furniture'],
    ['Side table', 'Furniture'],
    ['Digital signage display', 'IT'],
    ['Check-in kiosk', 'IT'],
  ],
};

const VENDORS = {
  'Medical Equipment': ['Apex Medical', 'Corvana Health', 'Helio Surgical'],
  IT: ['Northwind Tech', 'Bluepeak Networks'],
  Furniture: ['Halcyon Interiors', 'Ridgeway Furniture'],
};

// Floor plan slots: 5 rooms above the corridor, 5 below. viewBox 1000 x 460.
export const PLAN = { width: 1000, height: 460, corridor: { y: 200, h: 60 } };
const SLOTS = [
  { x: 20, w: 220, row: 0 },
  { x: 240, w: 180, row: 0 },
  { x: 420, w: 180, row: 0 },
  { x: 600, w: 180, row: 0 },
  { x: 780, w: 200, row: 0 },
  { x: 20, w: 180, row: 1 },
  { x: 200, w: 260, row: 1 },
  { x: 460, w: 160, row: 1 },
  { x: 620, w: 160, row: 1 },
  { x: 780, w: 200, row: 1 },
];

const PROJECT_DEFS = [
  {
    id: 'p1',
    name: 'St. Aldric Medical Center — East Tower',
    client: 'St. Aldric Health',
    location: 'Austin, TX',
    gc: 'Granite & Beam Builders',
    bias: 0.68,
    milestones: [
      ['Above-ceiling close-in — L1', -24, 1],
      ['Above-ceiling close-in — L2', -6, 1],
      ['FF&E move-in — Level 1', 9, 0.62],
      ['State licensure inspection', 34, 0.15],
      ['First patient day', 61, 0],
    ],
    floors: [
      {
        id: 'L1',
        name: 'Level 1 — Emergency',
        rooms: [
          ['101', 'Trauma 1', 'trauma'],
          ['102', 'Trauma 2', 'trauma'],
          ['103', 'Exam 3', 'exam'],
          ['104', 'Exam 4', 'exam'],
          ['105', 'CT Imaging', 'imaging'],
          ['110', 'Waiting', 'waiting'],
          ['111', 'Nurse Station', 'staff'],
          ['112', 'Clean Supply', 'support'],
          ['113', 'Exam 13', 'exam'],
          ['114', 'IDF Room', 'it'],
        ],
      },
      {
        id: 'L2',
        name: 'Level 2 — Surgical',
        rooms: [
          ['201', 'OR 1', 'or'],
          ['202', 'OR 2', 'or'],
          ['203', 'OR 3', 'or'],
          ['204', 'Sterile Core', 'support'],
          ['205', 'Pre-Op Bay', 'patient'],
          ['210', 'PACU', 'patient'],
          ['211', 'Nurse Station', 'staff'],
          ['212', 'Patient Room 212', 'patient'],
          ['213', 'Patient Room 213', 'patient'],
          ['214', 'IDF Room', 'it'],
        ],
      },
    ],
  },
  {
    id: 'p2',
    name: "Harbor View Children's Clinic Expansion",
    client: 'Harbor View Pediatrics',
    location: 'Tacoma, WA',
    gc: 'Northline Construction',
    bias: 0.38,
    milestones: [
      ['Framing complete', -30, 1],
      ['Above-ceiling close-in', 12, 0.55],
      ['FF&E delivery window opens', 40, 0.05],
      ['Substantial completion', 75, 0],
    ],
    floors: [
      {
        id: 'L1',
        name: 'Level 1 — Outpatient',
        rooms: [
          ['101', 'Exam 1', 'exam'],
          ['102', 'Exam 2', 'exam'],
          ['103', 'Exam 3', 'exam'],
          ['104', 'Procedure', 'trauma'],
          ['105', 'X-Ray', 'imaging'],
          ['110', 'Family Waiting', 'waiting'],
          ['111', 'Care Team Hub', 'staff'],
          ['112', 'Clean Supply', 'support'],
          ['113', 'Infusion Bay', 'patient'],
          ['114', 'IDF Room', 'it'],
        ],
      },
    ],
  },
];

export function seed() {
  const r = rng(20261201);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const projects = [];
  const rooms = [];
  const items = [];
  const inspections = [];
  const issues = [];
  let tagN = 1001;
  let inspN = 1;
  let issN = 1;

  for (const p of PROJECT_DEFS) {
    projects.push({
      id: p.id,
      name: p.name,
      client: p.client,
      location: p.location,
      gc: p.gc,
      floors: p.floors.map((f) => ({ id: f.id, name: f.name })),
      milestones: p.milestones.map(([name, off, progress], i) => ({
        id: `${p.id}-m${i}`,
        name,
        date: addDays(off),
        progress,
      })),
    });

    for (const f of p.floors) {
      f.rooms.forEach(([number, name, type], i) => {
        const slot = SLOTS[i];
        const id = `${p.id}-${number}`;
        const prog = clamp(p.bias + (r() - 0.5) * 0.7, 0, 1);
        const doneCount = Math.round(prog * CHECKLIST.length);
        rooms.push({
          id,
          projectId: p.id,
          floor: f.id,
          number,
          name,
          type,
          x: slot.x,
          y: slot.row ? 260 : 20,
          w: slot.w,
          h: 180,
          checklist: CHECKLIST.map((label, k) => ({ id: `c${k}`, label, done: k < doneCount })),
        });

        for (const [description, category] of CATALOG[type]) {
          const stage = clamp(Math.round(prog * 5 + (r() - 0.5) * 2.2), 0, 5);
          const prefix = category === 'IT' ? 'IT' : category === 'Furniture' ? 'FN' : 'ME';
          items.push({
            id: `${p.id}-f${tagN}`,
            projectId: p.id,
            tag: `${prefix}-${tagN++}`,
            description,
            category,
            vendor: pick(VENDORS[category]),
            roomId: id,
            status: FFE_STAGES[stage],
            due: addDays(Math.round((0.55 - prog) * 50 + r() * 20 - 10)),
          });
        }

        const nInsp = 1 + Math.floor(r() * 3);
        for (let k = 0; k < nInsp; k++) {
          const isObs = r() < 0.3;
          const [title, discipline] = isObs ? pick(OBSERVATIONS) : pick(INSP_TYPES);
          const off = -Math.floor(r() * 56);
          const result = off > -5 && r() < 0.6 ? 'Pending' : r() < 0.2 + prog * 0.7 ? 'Pass' : 'Fail';
          inspections.push({
            id: `${p.id}-i${inspN}`,
            projectId: p.id,
            number: `${isObs ? 'OBS' : 'INS'}-${String(inspN++).padStart(4, '0')}`,
            kind: isObs ? 'Observation' : 'Inspection',
            title,
            discipline,
            roomId: id,
            inspector: pick(TEAM),
            date: addDays(off),
            result,
            notes: '',
          });
        }

        const nIss = Math.floor((1 - prog) * 2.6 + r() * 0.9);
        for (let k = 0; k < nIss; k++) {
          const status = r() < 0.55 ? 'Open' : r() < 0.6 ? 'In Progress' : r() < 0.5 ? 'Ready for Review' : 'Closed';
          issues.push({
            id: `${p.id}-x${issN}`,
            projectId: p.id,
            number: `ISS-${String(issN++).padStart(4, '0')}`,
            title: pick(ISSUE_TITLES),
            roomId: id,
            priority: pick(['Critical', 'High', 'High', 'Medium', 'Medium', 'Low']),
            status,
            assignee: pick(TEAM),
            created: addDays(-Math.floor(r() * 30) - 1),
            due: addDays(Math.floor(r() * 24) - 8),
            description: '',
          });
        }
      });
    }
  }

  return { projectId: 'p1', projects, rooms, items, inspections, issues };
}
