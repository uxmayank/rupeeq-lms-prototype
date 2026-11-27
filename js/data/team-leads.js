// Sample data for My Team Leads. Example records only — not real customers.
// The first five records share IDs with js/data/leads.js so lead details resolve the same customer.

// Feedback values. `label` is the table chip text, `filter` the option text in the filter popover.
export const TEAM_FEEDBACK = {
  callDisconnect: { label: 'Disconnected',    filter: 'Call Disconnect', chip: 'notice' },
  followUp:       { label: 'Follow Up',       filter: 'Follow Up',       chip: 'information' },
  converted:      { label: 'Converted',       filter: 'Converted',       chip: 'positive' },
  notInterested:  { label: 'Not Interested',  filter: 'Not Interested',  chip: 'negative' },
  notContactable: { label: 'Not Contactable', filter: 'Not Contactable', chip: 'neutral' },
  notEligible:    { label: 'Not Eligible',    filter: 'Not Eligible',    chip: 'negative' },
  noFeedback:     { label: 'No feedback',     filter: null,              chip: 'neutral' },
};

export const SUB_FEEDBACK = ['Customer busy', 'Call back later', 'Documents pending', 'Rate too high', 'Already has a loan'];
export const OCCUPATIONS = ['Salaried', 'Self employed', 'Business owner'];
export const INCOME_BANDS = {
  under20: { label: 'Under ₹20k',   test: (n) => n < 20000 },
  '20to50': { label: '₹20k – ₹50k', test: (n) => n >= 20000 && n <= 50000 },
  over50:  { label: '₹50k+',        test: (n) => n > 50000 },
};
export const PROCESSES = ['PL Fresh', 'PL Top-up', 'Balance Transfer'];
export const ALLOCATION_TYPES = ['Auto', 'Manual', 'Round-robin'];
export const AGENTS = ['Kajal Sharma', 'Rohit Verma', 'Priya Nair', 'Amit', 'Sneha Kulkarni', 'Vikram Rao', 'Neha Joshi', 'Arjun Mehta'];

// "Today" for the prototype — periods (Daily / Weekly / Monthly) are measured back from here.
export const TODAY = '2026-11-27';

const L = (id, ref, name, date, time, city, occupation, mobile, income, feedback, more) => ({
  id, ref, name, date, time, city, occupation, mobile, income, feedback,
  subFeedback: null, agent: 'Kajal Sharma', process: 'PL Fresh', allocation: 'Auto', appointment: false,
  aiPriority: 'medium', qaScore: 60, fatal: false, aiAnalysed: true, pan: '', approved: 0, disbursed: 0,
  followUpDue: false, missedFollowUp: false,
  ...more,
});

export const teamLeads = [
  L('43038567', 'RQ10984794', 'Anil Singh',      '2026-11-27', '10:42 AM', 'Bangalore, Karnataka',   'Self employed',  '98765*****', 23000, 'converted',      { agent: 'Kajal Sharma',   pan: 'ABCPS1562K', aiPriority: 'high',   qaScore: 82, appointment: true,  approved: 482000, disbursed: 482000 }),
  L('43038568', 'RQ10984795', 'Priya Sharma',    '2026-11-27', '11:05 AM', 'Pune, Maharashtra',      'Salaried',       '99001*****', 48000, 'notEligible',    { agent: 'Rohit Verma',    pan: 'BHKPS2290L', aiPriority: 'low',    qaScore: 45, subFeedback: 'Rate too high' }),
  L('43038569', 'RQ10984796', 'Rahul Verma',     '2026-11-26', '09:18 AM', 'Lucknow, Uttar Pradesh', 'Self employed',  '98110*****', 31500, 'callDisconnect', { agent: 'Priya Nair',     pan: 'CQRPV7731M', aiPriority: 'medium', qaScore: 38, fatal: true, subFeedback: 'Customer busy' }),
  L('43038570', 'RQ10984797', 'Sneha Iyer',      '2026-11-26', '02:40 PM', 'Chennai, Tamil Nadu',    'Salaried',       '97400*****', 62000, 'noFeedback',     { agent: 'Kajal Sharma',   pan: 'DLMPI4410A', aiPriority: 'high',   qaScore: 0,  aiAnalysed: false, process: 'PL Top-up' }),
  L('43038571', 'RQ10984798', 'Mohit Gupta',     '2026-11-25', '12:15 PM', 'Jaipur, Rajasthan',      'Business owner', '98290*****', 85000, 'followUp',       { agent: 'Amit',           pan: 'EGTPG9081B', aiPriority: 'high',   qaScore: 74, appointment: true, followUpDue: true, subFeedback: 'Documents pending' }),
  L('43038572', 'RQ10984799', 'Kavya Reddy',     '2026-11-25', '03:22 PM', 'Hyderabad, Telangana',   'Salaried',       '90100*****', 54000, 'converted',      { agent: 'Rohit Verma',    pan: 'FKLPR3345C', aiPriority: 'high',   qaScore: 91, appointment: true,  approved: 650000, disbursed: 650000, allocation: 'Manual' }),
  L('43038573', 'RQ10984800', 'Arjun Nair',      '2026-11-24', '10:05 AM', 'Kochi, Kerala',          'Self employed',  '94470*****', 41000, 'callDisconnect', { agent: 'Sneha Kulkarni', pan: 'GHNPN6672D', aiPriority: 'low',    qaScore: 52, subFeedback: 'Call back later' }),
  L('43038574', 'RQ10984801', 'Deepak Yadav',    '2026-11-24', '04:48 PM', 'Patna, Bihar',           'Salaried',       '97710*****', 19500, 'notContactable', { agent: 'Vikram Rao',     pan: 'HJRPY1209E', aiPriority: 'low',    qaScore: 28, fatal: true }),
  L('43038575', 'RQ10984802', 'Pooja Mehta',     '2026-11-23', '11:30 AM', 'Ahmedabad, Gujarat',     'Business owner', '98250*****', 96000, 'converted',      { agent: 'Priya Nair',     pan: 'JKMPM5534F', aiPriority: 'high',   qaScore: 88, appointment: true,  approved: 777644, disbursed: 777644, process: 'Balance Transfer' }),
  L('43038576', 'RQ10984803', 'Sandeep Kumar',   '2026-11-23', '01:12 PM', 'Delhi, Delhi',           'Salaried',       '98180*****', 72000, 'followUp',       { agent: 'Kajal Sharma',   pan: 'KLNPK8812G', aiPriority: 'medium', qaScore: 66, followUpDue: true, subFeedback: 'Documents pending', allocation: 'Round-robin' }),
  L('43038577', 'RQ10984804', 'Ritu Agarwal',    '2026-11-22', '09:55 AM', 'Kolkata, West Bengal',   'Salaried',       '98300*****', 38000, 'notInterested',  { agent: 'Neha Joshi',     pan: 'LMQPA2276H', aiPriority: 'low',    qaScore: 57, subFeedback: 'Already has a loan' }),
  L('43038578', 'RQ10984805', 'Manish Tiwari',   '2026-11-22', '05:20 PM', 'Bhopal, Madhya Pradesh', 'Self employed',  '94250*****', 27500, 'converted',      { agent: 'Amit',           pan: 'MNRPT4419J', aiPriority: 'medium', qaScore: 79, approved: 500000, appointment: true }),
  L('43038579', 'RQ10984806', 'Ananya Das',      '2026-11-21', '10:10 AM', 'Bhubaneswar, Odisha',    'Salaried',       '93370*****', 45500, 'noFeedback',     { agent: 'Arjun Mehta',    pan: 'NPSPD7763K', aiPriority: 'medium', qaScore: 0,  aiAnalysed: false }),
  L('43038580', 'RQ10984807', 'Harpreet Kaur',   '2026-11-21', '03:45 PM', 'Chandigarh, Punjab',     'Business owner', '98150*****', 120000, 'followUp',      { agent: 'Rohit Verma',    pan: 'PQTPK3398L', aiPriority: 'high',   qaScore: 84, followUpDue: true, process: 'PL Top-up', subFeedback: 'Call back later' }),
  L('43038581', 'RQ10984808', 'Suresh Patil',    '2026-11-21', '06:02 PM', 'Nagpur, Maharashtra',    'Self employed',  '98220*****', 33000, 'callDisconnect', { agent: 'Vikram Rao',     pan: 'QRUPP6645M', aiPriority: 'low',    qaScore: 41, fatal: true, subFeedback: 'Customer busy' }),
  L('43038582', 'RQ10984809', 'Nikita Joshi',    '2026-11-18', '11:48 AM', 'Indore, Madhya Pradesh', 'Salaried',       '97520*****', 29000, 'notEligible',    { agent: 'Neha Joshi',     pan: 'RSVPJ9912N', aiPriority: 'low',    qaScore: 49 }),
  L('43038583', 'RQ10984810', 'Imran Khan',      '2026-11-17', '02:05 PM', 'Mumbai, Maharashtra',    'Business owner', '98200*****', 150000, 'converted',     { agent: 'Sneha Kulkarni', pan: 'STWPK1187P', aiPriority: 'high',   qaScore: 93, approved: 1200000, disbursed: 1200000, appointment: true, allocation: 'Manual' }),
  L('43038584', 'RQ10984811', 'Lakshmi Menon',   '2026-11-14', '10:33 AM', 'Thiruvananthapuram, Kerala', 'Salaried',   '94460*****', 52000, 'followUp',       { agent: 'Priya Nair',     pan: 'TUXPM4453Q', aiPriority: 'medium', qaScore: 70, missedFollowUp: true, subFeedback: 'Documents pending' }),
  L('43038585', 'RQ10984812', 'Gaurav Saxena',   '2026-11-12', '04:16 PM', 'Noida, Uttar Pradesh',   'Salaried',       '98710*****', 64000, 'notInterested',  { agent: 'Arjun Mehta',    pan: 'UVYPS7720R', aiPriority: 'low',    qaScore: 55, subFeedback: 'Rate too high' }),
  L('43038586', 'RQ10984813', 'Meera Pillai',    '2026-11-09', '12:40 PM', 'Coimbatore, Tamil Nadu', 'Self employed',  '94430*****', 36500, 'notContactable', { agent: 'Kajal Sharma',   pan: 'VWZPP2286S', aiPriority: 'medium', qaScore: 33, fatal: true }),
  L('43038587', 'RQ10984814', 'Rakesh Chauhan',  '2026-11-06', '09:27 AM', 'Surat, Gujarat',         'Business owner', '98790*****', 88000, 'converted',      { agent: 'Amit',           pan: 'WXAPC5562T', aiPriority: 'high',   qaScore: 86, approved: 900000, disbursed: 650000, process: 'Balance Transfer' }),
  L('43038588', 'RQ10984815', 'Divya Bansal',    '2026-11-03', '03:58 PM', 'Gurugram, Haryana',      'Salaried',       '98100*****', 76000, 'followUp',       { agent: 'Vikram Rao',     pan: 'XYBPB8839U', aiPriority: 'medium', qaScore: 62, missedFollowUp: true, allocation: 'Round-robin' }),
];
