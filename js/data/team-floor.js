// Team performance page — example data only, not real people or customers.
// Figma: Final Screens › Prototype › Team performance – DS Foundations (281:21219).

// Agents on the floor today. `spotlight` feeds the Agent spotlight card; `floor` the Live floor card;
// `rhythm` the Today's rhythm timeline (call count, long calls, appointments booked).
export const AGENTS = [
  {
    id: 'shashikant', initials: 'SP', short: 'Shashikant', name: 'Shashikant Pandey', role: 'Agent',
    login: 'rpq_lms_11', dialer: 64, mobile: '98110 42261', talktime: '1h 05m', online: true,
    status: { kind: 'on-call', label: 'On a call · 4m' },
    rank: '#1 on talktime', badge: 'Most calls today',
    kpis: { talktime: ['1h 05m', '108% of 1h goal'], appointments: [2, '2nd in team'], followUps: [26, '19 call-backs'], banks: [1, 'HDFC Bank'], approved: ['₹3,00,000', '1 lead'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 1, eligible: 1, notInterested: 0, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 19, interested: 6, alreadyOd: 1 },
    quality: { score: 78, label: 'Good', calls: 18, fatal: 0 },
    floor: { chip: ['positive', 'On call'], timer: 252, timerTone: 'success', note: 'Rohit Sharma · ₹3L personal loan' },
    rhythm: { calls: 112, long: 9, appts: 2, summary: '112 calls · 2 appts' },
  },
  {
    id: 'ranvir', initials: 'RK', short: 'Ranvir', name: 'Ranvir Kumar', role: 'Agent',
    login: 'rpq_lms_12', dialer: 66, mobile: '97400 18324', talktime: '0h 52m', online: true,
    status: { kind: 'wrap-up', label: 'Wrap-up · 1m' },
    rank: '#2 on talktime', badge: 'Most follow-ups',
    kpis: { talktime: ['0h 52m', '87% of 1h goal'], appointments: [0, '—'], followUps: [17, '11 call-backs'], banks: [0, '—'], approved: ['₹0', '0 leads'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 0, eligible: 0, notInterested: 0, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 11, interested: 5, alreadyOd: 1 },
    quality: { score: 64, label: 'Average', calls: 15, fatal: 0 },
    floor: { chip: ['information', 'Wrap-up'], timer: 45, timerTone: 'brand', note: 'Disposing as Follow up' },
    rhythm: { calls: 98, long: 8, appts: 0, summary: '98 calls · 17 follow-ups' },
  },
  {
    id: 'kajal', initials: 'KJ', short: 'Kajal', name: 'Kajal', role: 'Agent',
    login: 'rpq_lms_13', dialer: 67, mobile: '90100 55872', talktime: '0h 47m', online: true,
    status: { kind: 'on-call', label: 'On a call · 2m' },
    rank: '#3 on talktime', badge: '1 fatal error',
    kpis: { talktime: ['0h 47m', '78% of 1h goal'], appointments: [0, '—'], followUps: [12, '8 call-backs'], banks: [0, '—'], approved: ['₹0', '0 leads'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 0, eligible: 0, notInterested: 0, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 8, interested: 4, alreadyOd: 0 },
    quality: { score: 48, label: 'Needs work', calls: 14, fatal: 1 },
    floor: { chip: ['positive', 'On call'], timer: 118, timerTone: 'success', note: 'Neha Verma · ₹1.5L personal loan' },
    rhythm: { calls: 92, long: 10, appts: 0, summary: '92 calls · 1 fatal', alert: true },
  },
  {
    id: 'tushar', initials: 'T', short: 'Tushar', name: 'Tushar', role: 'Agent',
    login: 'rpq_lms_14', dialer: 69, mobile: '84332 08317', talktime: '0h 08m', online: true,
    status: { kind: 'on-call', label: 'On a call · 2m' },
    rank: '#4 on talktime', badge: 'Top appointment setter',
    kpis: { talktime: ['0h 08m', '13% of 1h goal'], appointments: [3, 'Most in team', 'success'], followUps: [21, '14 call-backs'], banks: [0, '—'], approved: ['₹0', '0 leads'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 1, eligible: 1, notInterested: 1, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 14, interested: 6, alreadyOd: 1 },
    quality: { score: 72, label: 'Good', calls: 12, fatal: 1 },
    floor: { chip: ['notice', 'Idle'], timer: null, idle: '18 min', timerTone: 'warning', note: 'Last call ended 4:12 PM', nudge: true },
    rhythm: { calls: 42, long: 3, appts: 3, summary: '42 calls · 3 appts', idleTail: true },
  },
  {
    id: 'anurag', initials: 'AM', short: 'Anurag', name: 'Anurag Mandal', role: 'Team leader',
    login: 'rpq_tl_3', dialer: 12789, mobile: '98765 43210', talktime: '0h 00m', online: false,
    status: { kind: 'offline', label: 'Offline' },
    rank: 'Team leader', badge: 'Not on dialer',
    kpis: { talktime: ['0h 00m', '—'], appointments: [0, '—'], followUps: [0, '—'], banks: [0, '—'], approved: ['₹0', '0 leads'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 0, eligible: 0, notInterested: 0, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 0, interested: 0, alreadyOd: 0 },
    quality: null,
    floor: { chip: ['neutral', 'Offline'], timer: null, note: 'You · not on dialer', muted: true },
    rhythm: { calls: 0, empty: 'No calls today', summary: 'No calls' },
  },
  {
    id: 'test-lms', initials: 'TL', short: 'Test LMS', name: 'Test LMS', role: 'Agent',
    login: 'rpq_lms_99', dialer: 70, mobile: '—', talktime: 'Off', online: false,
    status: { kind: 'offline', label: 'Not logged in' },
    rank: 'Off today', badge: 'Not logged in',
    kpis: { talktime: ['0h 00m', '—'], appointments: [0, '—'], followUps: [0, '—'], banks: [0, '—'], approved: ['₹0', '0 leads'], disbursed: ['₹0', '0 leads'] },
    appointments: { followUp: 0, eligible: 0, notInterested: 0, notEligible: 0, notContactable: 0 },
    followUpTypes: { callBack: 0, interested: 0, alreadyOd: 0 },
    quality: null,
    floor: { chip: ['neutral', 'Not logged in'], timer: null, note: 'No login today', muted: true },
    rhythm: { calls: 0, empty: 'Not logged in today', summary: 'Not logged in' },
  },
];

// Where leads drop — team funnel for the period (Weekly figures from Figma).
export const FUNNEL = [
  { label: 'Calls', value: 344 },
  { label: 'Connected', value: 342 },
  { label: 'Over 1 min', value: 23 },
  { label: 'Appointments', value: 5 },
  { label: 'Bank added', value: 0 },
  { label: 'Approved', value: 0 },
  { label: 'Disbursed', value: 0 },
];

// AI call analysis — one record per analysed call; the four breakdowns are counted from these.
export const AI_CALLS = [
  { id: 'c1', priority: 'p3', salary: '50-75', qa: '25-50', fatal: true },
  { id: 'c2', priority: 'p4', salary: null, qa: '50-75', fatal: false },
  { id: 'c3', priority: 'p5', salary: null, qa: '75+', fatal: false },
  { id: 'c4', priority: 'p5', salary: null, qa: null, fatal: true },
  { id: 'c5', priority: 'p5', salary: null, qa: null, fatal: false },
];
export const AI_QUALITY = 60;
export const AI_GROUPS = [
  { key: 'priority', title: 'Priority level', items: [
    { value: 'p3', label: 'P3 · Nurture', tone: 'brand' },
    { value: 'p4', label: 'P4 · Low', tone: 'warning' },
    { value: 'p5', label: 'P5 · Ignore', tone: 'neutral' },
  ] },
  { key: 'salary', title: 'Salary band', items: [
    { value: '50-75', label: '₹50k – 75k', tone: 'brand' },
  ] },
  { key: 'qa', title: 'QA score', items: [
    { value: '25-50', label: '25 to 50', tone: 'warning' },
    { value: '50-75', label: '50 to 75', tone: 'brand' },
    { value: '75+', label: 'Above 75', tone: 'positive' },
  ] },
  { key: 'fatal', title: 'Fatal', items: [
    { value: true, label: 'Fatal', tone: 'negative' },
  ] },
];

// Lead feedback — how every lead was dispositioned, with the top reasons per type.
export const FEEDBACK_TYPES = [
  { key: 'not-contactable', label: 'Not Contactable', count: 9990, share: '76%', tone: 'dark', reasons: [['Call not answered', 5820], ['Switched off', 2410], ['Number busy', 1180], ['Invalid number', 580]] },
  { key: 'not-interested', label: 'Not Interested', count: 1952, share: '15%', tone: 'warning', reasons: [['No loan requirement', 1104], ['Already has a loan', 512], ['High interest rate', 336]] },
  { key: 'not-eligible', label: 'Not Eligible', count: 729, share: '6%', tone: 'negative', reasons: [['Low CIBIL score', 402], ['Salary below ₹25k', 211], ['Self-employed, no ITR', 116]] },
  { key: 'follow-up', label: 'Follow Up', count: 311, share: '2%', tone: 'brand', reasons: [['Call back', 214], ['Interested follow-up', 82], ['Already OD', 15]] },
  { key: 'dnd', label: 'DND', count: 73, share: '0.6%', tone: 'dark', reasons: [['Global DND', 58], ['Asked not to call', 15]] },
  { key: 'no-feedback', label: 'No feedback', count: 69, share: '0.5%', tone: 'neutral', reasons: [['Not dispositioned yet', 69]] },
  { key: 'eligible', label: 'Eligible', count: 2, share: '<0.1%', tone: 'positive', reasons: [['Appointment fixed', 2]] },
];

// Today's rhythm — shift 10 AM to 7 PM; "now" marker at 6:24 PM (as drawn in Figma).
export const SHIFT = { start: 10, end: 19, now: 18.4 };
