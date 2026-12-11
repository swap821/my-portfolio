/* An example GAGOS life cycle, following the official frontend's behaviour
   contract (docs/frontend in the GAGOS repo): arrival, rest, awakening,
   materialisation, orchestration, working, reabsorption, with the permission
   and stop overlays. Seat states and tints come from the Spinal Conductor
   (anatomicalConductor.ts). Everything here is an example drawn for the site,
   not a recording of a live run. */

// Spinal Conductor seat states. Tints for empty to reabsorbing match the
// official conductor; verified and failed use the art direction's green and a
// warning red.
export const SEAT_TINT = {
  empty: '#5d5f86',
  waiting: '#6f9dff',
  active: '#8dffd1',
  held: '#ffb06e',
  reabsorbing: '#a9fff3',
  verified: '#54f0a0',
  failed: '#ff6b5e',
};

export const MEMBRANE_TINT = { clear: '#7bf5fb', held: '#ffb06e', refused: '#ff6b5e', stopped: '#ff6b5e' };

// Official motion constants: a nerve retracts in 380 ms, surfaces cascade 110 ms apart.
export const RETRACT_MS = 380;
export const CASCADE_MS = 110;

const BRIEF = { seat: 1, label: 'Briefing', kind: 'Local clerk' };
const ADVICE = { seat: 2, label: 'Council advice', kind: 'Advisory only' };
const STAGE = { seat: 4, label: 'Staged workspace', kind: 'Docker, no network' };
const PROOF = { seat: 5, label: 'Proof', kind: 'Tests and digests' };

export const EXAMPLE_REQUEST = 'Add a library to my project and test it';

export const PHASES = [
  {
    id: 'arrival', label: 'Arrival', ms: 1700, status: 'GAGOS is arriving.',
    say: 'The point field gathers into the body: the brain first, then the spine it hangs from.',
    seats: {}, branches: [],
  },
  {
    id: 'rest', label: 'Rest', ms: 2600, status: 'GAGOS is resting.',
    say: 'A slow breath. Nothing is running, so nothing pretends to be busy. The first vertebra glows softly, ready for a request.',
    seats: { 0: 'waiting' }, branches: [],
  },
  {
    id: 'awakening', label: 'Awakening', ms: 2300, status: 'GAGOS is listening.',
    say: `A request arrives at the brainstem ("${EXAMPLE_REQUEST}"), and the brain's attention turns toward it.`,
    seats: { 0: 'active' }, branches: [], attention: 1,
  },
  {
    id: 'materialization', label: 'Materialisation', ms: 2700, status: 'GAGOS is working.',
    say: 'A nerve reaches out from vertebra 02 and a surface opens at its end: the local clerk’s briefing.',
    seats: { 0: 'active', 1: 'active' }, branches: [BRIEF], attention: 0.6,
  },
  {
    id: 'orchestration', label: 'Orchestration', ms: 3300, status: 'GAGOS is working.',
    say: 'More surfaces form in turn, 110 ms apart. Each one stays tied to the vertebra it grew from, so you can always see where work lives.',
    seats: { 0: 'active', 1: 'waiting', 2: 'active', 4: 'waiting' }, branches: [BRIEF, ADVICE, STAGE], attention: 0.5,
  },
  {
    id: 'permission', label: 'Permission', status: 'GAGOS is waiting for your decision.',
    say: 'Adding a library is a yellow action. The body holds still, the membrane closes, and the gateway on vertebra 04 asks you. Nothing runs until you choose.',
    seats: { 0: 'active', 1: 'waiting', 2: 'waiting', 3: 'held', 4: 'waiting' }, branches: [BRIEF, ADVICE, STAGE],
    membrane: 'held', hold: 1, attention: 0.3, waitsForYou: true,
  },
  {
    id: 'working', label: 'Working', ms: 3300, status: 'GAGOS is working.',
    say: 'You allowed it once. The work crosses into the isolated container, and activity flows along the nerve to its surface. There is no fake progress bar.',
    seats: { 1: 'verified', 2: 'waiting', 3: 'verified', 4: 'active' }, branches: [ADVICE, { ...STAGE, working: true }],
    attention: 0.4, receipts: [1],
  },
  {
    id: 'verification', label: 'Verification', ms: 2900, status: 'GAGOS is working.',
    say: 'Tests and file digests decide whether the work is accepted. A model saying it is done is not proof.',
    seats: { 3: 'verified', 4: 'waiting', 5: 'active' }, branches: [STAGE, { ...PROOF, working: true }],
    attention: 0.4, receipts: [1, 2],
  },
  {
    id: 'reabsorption', label: 'Reabsorption', ms: 2800, status: 'GAGOS is resting.',
    say: 'Each nerve retracts and its surface settles back into a receipt at its vertebra. The result goes to memory with where it came from.',
    seats: { 1: 'verified', 2: 'verified', 3: 'verified', 4: 'verified', 5: 'verified', 6: 'active' }, branches: [],
    receipts: [1, 2, 4, 5],
  },
];

export const REFUSED = {
  id: 'refused', label: 'Refused', status: 'GAGOS is resting.',
  say: 'You chose not to allow it. The membrane turns red, every surface is reabsorbed, and nothing was run.',
  seats: { 3: 'failed' }, branches: [], membrane: 'refused', receipts: [1, 2],
};

export const STOPPED = {
  id: 'stopped', label: 'Stopped', status: 'GAGOS stopped.',
  say: 'You pressed stop. Stop outranks everything else: every open surface retracts at once and nothing more runs.',
  seats: {}, branches: [], membrane: 'stopped', hold: 1,
};

export const phaseIndex = (id) => PHASES.findIndex((p) => p.id === id);
