// Team headquarters design: all site content in one place.

export const PROFILE = {
  name: 'Swapnil Kumar',
  role: 'Full-stack developer building safe, testable AI tools.',
  intro:
    "I'm a second-year BCA student at Manipal University Jaipur. My main project, GAGOS, is an AI agent runtime in Python where every risky action needs a check or a human yes.",
  status: 'Open to software engineering internships',
  location: 'Jamshedpur, India',
  education: 'BCA (online), Manipal University Jaipur, 2024 to 2027 (expected)',
  email: 'kumarswapnil82@gmail.com',
  phone: '+91 80925 13413',
  phoneHref: 'tel:+918092513413',
  github: 'https://github.com/swap821',
  linkedin: 'https://www.linkedin.com/in/swapnil-kumar-73a68a308',
  resume: '/Resume.pdf',
  resumeName: 'Swapnil_Kumar_Resume.pdf',
};

export const GAGOS_REPO = 'https://github.com/swap821/ai-editor';

// Ordered like a team entry list. "status" says what a visitor can open.
export const PROJECTS = [
  {
    id: 'gagos',
    chassis: 'LAB-00', kind: 'lab', classLabel: 'The lab', color: '#7bf5fb',
    name: 'GAGOS',
    short: 'Governed AI agent runtime',
    status: 'Alpha',
    stack: ['Python', 'Docker', 'Ollama', 'pytest', 'React'],
    problem: 'AI agents can run code and change files, and a confident model can still be wrong.',
    built:
      'A runtime where models only propose. Every action is sorted green, yellow or red, risky steps wait for a human yes, work runs in an isolated workspace, and each change is logged and can be rolled back.',
    proof: ['~130K lines of Python', '~180K lines of tests', 'CI on 3 operating systems', '85% coverage gate'],
    code: GAGOS_REPO,
    demo: null,
    hero: true,
    flagship: true,
  },
  {
    id: 'devstore',
    chassis: 'SK-01', kind: 'gt3', classLabel: 'GT3', color: '#ff8a1f',
    why: 'Built like a GT3 car: a real product that has to work for real users, with payments on board.',
    name: 'DevStore',
    short: 'Full-stack e-commerce',
    status: 'Live',
    stack: ['React', 'Node.js', 'MongoDB', 'Stripe'],
    problem: 'A store needs listings, a cart and a safe way to take payment.',
    built: 'Product listings, a cart drawer and Stripe checkout, with a Node.js and MongoDB backend.',
    code: 'https://github.com/swap821/mini-ecommerce',
    demo: 'https://mini-ecommerce-six-gold.vercel.app',
    hero: true,
  },
  {
    id: 'career',
    chassis: 'SK-02', kind: 'p2', classLabel: 'P2 prototype', color: '#3b8cff',
    why: 'A P2 prototype: a lighter build that proves an idea fast, here machine learning matching.',
    name: 'AI Career Assistant',
    short: 'Resume to job matching',
    status: 'Code',
    stack: ['Python', 'Flask', 'spaCy', 'React'],
    problem: 'Job seekers rarely know how well their resume fits a role.',
    built:
      'Matches a resume against a job description, scores the skill fit with spaCy and sentence-transformers, and suggests improvements using Claude on AWS Bedrock.',
    code: 'https://github.com/swap821/ai-career-assistant',
    demo: null,
    hero: true,
  },
  {
    id: 'chat',
    chassis: 'SK-03', kind: 'single', classLabel: 'Single seater', color: '#b994ff',
    why: 'A single seater: everything stripped back for one job, raw real-time speed.',
    name: 'Live Chat',
    short: 'Real-time WebSocket chat',
    status: 'Live',
    stack: ['React', 'Socket.io', 'Node.js'],
    built: 'A real-time chat room with instant message delivery.',
    code: 'https://github.com/swap821/live-chat-app',
    demo: 'https://live-chat-app-five-amber.vercel.app',
  },
  {
    id: 'kanban',
    chassis: 'SK-04', kind: 'endurance', classLabel: 'Endurance prototype', color: '#ff4b3e',
    why: 'An endurance car: built for the long run, planning work across many stints.',
    name: 'Kanban Board',
    short: 'Drag-and-drop task board',
    status: 'Live',
    stack: ['React', 'Node.js', 'MongoDB'],
    built: 'A task board with drag-and-drop columns, backed by a Node.js and MongoDB API.',
    code: 'https://github.com/swap821/kanban-project',
    demo: 'https://kanban-project-gamma-roan.vercel.app',
  },
  {
    id: 'crypto',
    chassis: 'SK-05', kind: 'data', classLabel: 'Data car', color: '#22d3ee',
    why: 'The data car: it runs to collect numbers, with live prices and charts.',
    name: 'Crypto Tracker',
    short: 'Live price dashboard',
    status: 'Live',
    stack: ['React', 'Charts'],
    built: 'Live crypto prices with charts, and a fallback when the price API hits its rate limit.',
    code: 'https://github.com/swap821/crypto-tracker',
    demo: 'https://crypto-tracker-five-eosin.vercel.app',
  },
  {
    id: 'face',
    chassis: 'T-01', kind: 'test', classLabel: 'Test car', color: '#9aa0a6',
    why: 'A test car for computer vision ideas.',
    name: 'Face Emotion Detector',
    short: 'Deep learning vision',
    status: 'Code',
    stack: ['Python', 'TensorFlow', 'React'],
    built: 'Recognises facial expressions in real time with a CNN, running inference off the main thread.',
    code: 'https://github.com/swap821/face-emotion-detector',
    demo: null,
  },
  {
    id: 'predictor',
    chassis: 'T-02', kind: 'test', classLabel: 'Test car', color: '#9aa0a6',
    why: 'A test car for a prediction model behind an API.',
    name: 'ML Student Predictor',
    short: 'Score prediction API',
    status: 'Code',
    stack: ['Python', 'scikit-learn', 'FastAPI'],
    built: "Predicts a student's exam score from study habits with a scikit-learn model behind FastAPI.",
    code: 'https://github.com/swap821/ml-student-predictor',
    demo: null,
  },
  {
    id: 'sentiment',
    chassis: 'T-03', kind: 'test', classLabel: 'Test car', color: '#9aa0a6',
    why: 'A test car for language scoring.',
    name: 'Sentiment Analysis',
    short: 'NLP scoring app',
    status: 'Code',
    stack: ['Python', 'Flask', 'React'],
    built: 'Scores the sentiment of single texts or whole CSV files.',
    code: 'https://github.com/swap821/sentiment-analysis-app',
    demo: null,
  },
];

// The GAGOS being: each vertebra on its spine is a seat for one real GAGOS
// stage, in the order a request travels down from the brain.
export const SEATS = [
  {
    id: 'request', short: 'Human approval', n: 1, gagos: 'Human request and approval', organ: 'Brainstem',
    plain: 'Every job starts with a human request, and anything risky waits for a human yes. Models suggest, people decide.',
  },
  {
    id: 'clerk', short: 'Local clerk', n: 2, gagos: 'Local clerk (Ollama)', organ: 'First vertebra',
    plain: 'A small local model reads the request first, prepares a briefing and routes it. By default nothing leaves the machine, and secrets are redacted before anything may.',
  },
  {
    id: 'council', short: 'Queen council', n: 3, gagos: 'Queen council (8 specialists)', organ: 'Second vertebra',
    plain: 'Eight permanent specialists, such as planning, security, testing and critique, deliberate on each plan. They can constrain or stop it, but never act on it.',
  },
  {
    id: 'gateway', short: 'Security gateway', n: 4, gagos: 'Security gateway', organ: 'Third vertebra',
    plain: 'Every action gets a trust level. Green runs, yellow waits for a human yes, red is blocked outright.',
  },
  {
    id: 'executor', short: 'Docker executor', n: 5, gagos: 'Docker executor', organ: 'Fourth vertebra',
    plain: 'Approved work crosses one boundary into an isolated, staged container with no network by default. Results are promoted or rolled back.',
  },
  {
    id: 'verify', short: 'Verification', n: 6, gagos: 'pytest verification', organ: 'Fifth vertebra',
    plain: "A model saying \"fixed it\" isn't proof. Tests, file digests and run receipts decide whether work is accepted.",
  },
  {
    id: 'memory', short: 'Memory', n: 7, gagos: 'Memory with provenance', organ: 'Sixth vertebra',
    plain: 'Every memory keeps where it came from, how sure it is and whether it was verified. Nothing becomes trusted on a model\'s word.',
  },
  {
    id: 'replay', short: 'Learned skills', n: 8, gagos: 'Learned skills (still being proven)', organ: 'Seventh vertebra',
    plain: 'A verified workflow can become a candidate skill, and only a human can switch it on. This is still being proven: no learned skill is active yet.',
  },
];

// Illustrative actions for the trust demo. These show GAGOS's rules,
// they are not a recording of a live run.
export const ACTIONS = [
  {
    id: 'read', label: 'Read a file in the project', flag: 'green',
    steps: ['Clerk checks the request', 'Council reviews the plan', 'Gateway: GREEN'],
    result: 'Runs straight away inside the sealed workspace, and a receipt is logged.',
  },
  {
    id: 'install', label: 'Install a new package', flag: 'yellow',
    steps: ['Clerk checks the request', 'Council reviews the plan', 'Gateway: YELLOW'],
    result: 'Paused. Nothing runs until a human approves it.',
    approved: 'Approved by you. It runs in the sealed workspace, and the change is hashed so it can be rolled back.',
    denied: 'Denied by you. Nothing ran, and the decision is logged.',
  },
  {
    id: 'delete', label: 'Delete files outside the project folder', flag: 'red',
    steps: ['Clerk checks the request', 'Council reviews the plan', 'Gateway: RED'],
    result: 'Blocked. The scope lock forbids it, and no approval can override a red flag.',
  },
];

export const TELEMETRY = [
  { value: 130, suffix: 'K', label: 'lines of Python in GAGOS', max: 200 },
  { value: 180, suffix: 'K', label: 'lines of tests', max: 200 },
  { value: 85, suffix: '%', label: 'coverage gate in CI', max: 100 },
  { value: 3, suffix: '', label: 'operating systems in CI', max: 3 },
  { value: 8, suffix: '', label: 'specialists on the council', max: 8 },
  { value: 486, suffix: '', label: 'attack tests passing, 0 failing', max: 486 },
];

export const SKILLS = [
  { group: 'Languages', items: ['Python', 'JavaScript', 'TypeScript', 'C and C++'] },
  { group: 'Frontend', items: ['React', 'Tailwind', 'Framer Motion', 'Three.js'] },
  { group: 'Backend', items: ['Node.js', 'Express', 'FastAPI', 'Flask', 'Socket.io', 'MongoDB'] },
  { group: 'AI and ML', items: ['Ollama', 'Claude and Gemini APIs', 'spaCy', 'scikit-learn', 'TensorFlow'] },
  { group: 'Quality and ops', items: ['pytest', 'GitHub Actions CI', 'Docker', 'Vercel', 'Git'] },
];

export const TEAM = { name: 'SK Prototypes', tag: 'Team headquarters' };

// Skills shown as the departments of a race team.
export const DEPARTMENTS = [
  { dept: 'Aero', group: 'Frontend', what: 'Shapes what people see and touch.' },
  { dept: 'Power unit', group: 'Backend', what: 'Makes it go: servers, APIs and data.' },
  { dept: 'Data and strategy', group: 'AI and ML', what: 'Models that read the data and decide.' },
  { dept: 'Scrutineering', group: 'Quality and ops', what: 'Checks every car before it runs.' },
  { dept: 'Workshop', group: 'Languages', what: 'The tools everything is built with.' },
];

// Milestones shown as rounds of a season. Only dates I know for sure.
export const SEASON = [
  { round: 'R1', when: '2024', title: 'Started BCA', text: 'Online, at Manipal University Jaipur.' },
  { round: 'R2', when: 'Learning laps', title: 'Shipped full-stack apps', text: 'DevStore, Live Chat, Kanban and Crypto Tracker, each one live.' },
  { round: 'R3', when: 'June 2026', title: 'Started GAGOS', text: 'A governed AI agent runtime, built on my own.' },
  { round: 'R4', when: '2026', title: '3,000+ contributions', text: 'On GitHub in the last year.' },
  { round: 'R5', when: 'Next', title: 'Software engineering internship', text: 'Open now. This is the round I want to race next.', next: true },
  { round: 'R6', when: '2027', title: 'BCA finish', text: 'Expected.' },
];
