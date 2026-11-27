// Sample data for the Lead details screen. Example records only — not real customers.
import { findLead } from './leads.js';

export const SALUTATIONS = ['Mr', 'Ms', 'Mrs', 'Dr'];
export const OCCUPATIONS = ['Salaried', 'Self-employed', 'Self-emp (OnCA)'];

export const COMPANIES = [
  'Infosys Ltd', 'Tata Consultancy Services', 'Wipro Ltd', 'HCL Technologies', 'Tech Mahindra',
  'Accenture India', 'Cognizant Technology Solutions', 'Reliance Industries', 'Larsen & Toubro',
  'Mahindra & Mahindra', 'Bharti Airtel', 'Flipkart Internet Pvt Ltd', 'Zomato Ltd', 'Swiggy (Bundl Technologies)',
  'Apollo Hospitals', 'Asian Paints', 'Maruti Suzuki India', 'Amazon Development Centre India',
];

// State → cities. City picks set the state automatically.
export const LOCATIONS = {
  'Andhra Pradesh': ['Madanapalle', 'Tirupati', 'Visakhapatnam', 'Vijayawada', 'Guntur'],
  Karnataka: ['Bangalore', 'Mysuru', 'Mangaluru', 'Hubballi'],
  Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
  'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
  'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Noida', 'Varanasi'],
  Rajasthan: ['Jaipur', 'Udaipur', 'Jodhpur'],
  Telangana: ['Hyderabad', 'Warangal'],
  Delhi: ['New Delhi'],
};
export const STATES = Object.keys(LOCATIONS);
export const cityState = (city) => STATES.find((s) => LOCATIONS[s].includes(city)) || '';

// Feedback → status chip tone and sub-feedback choices
export const FEEDBACK_OPTIONS = [
  { value: 'interested',     label: 'Interested',      chipLabel: 'Interested',      chip: 'primary',     sub: ['Wants best rate', 'Docs ready', 'Will share docs later'] },
  { value: 'followUp',       label: 'Follow up',       chipLabel: 'Follow Up',       chip: 'information', sub: ['Call back later', 'Busy, call tomorrow', 'Asked for offer on WhatsApp'] },
  { value: 'notEligible',    label: 'Not eligible',    chipLabel: 'Not Eligible',    chip: 'negative',    sub: ['Low CIBIL score', 'Income below policy', 'High existing EMIs', 'Age criteria not met'] },
  { value: 'notContactable', label: 'Not contactable', chipLabel: 'Not contactable', chip: 'notice',      sub: ['Call disconnected', 'Switched off', 'Not reachable', 'Ringing, no answer'] },
  { value: 'notInterested',  label: 'Not interested',  chipLabel: 'Not Interested',  chip: 'neutral',     sub: ['Rate too high', 'Already took a loan', 'No requirement'] },
  { value: 'converted',      label: 'Converted',       chipLabel: 'Converted',       chip: 'positive',    sub: ['Sanctioned', 'Loan disbursed'] },
];
const LEAD_FEEDBACK_MAP = { converted: 'converted', notEligible: 'notEligible', disconnected: 'notContactable', followUp: 'followUp', interested: 'interested', notContacted: 'notContactable' };
export const feedbackOption = (value) => FEEDBACK_OPTIONS.find((f) => f.value === value) || FEEDBACK_OPTIONS[0];

// Bank applications
export const BANKS = [
  { name: 'HDFC Bank', logo: 'hdfc' },
  { name: 'ICICI Bank' }, { name: 'Axis Bank' }, { name: 'Kotak Mahindra Bank' },
  { name: 'State Bank of India' }, { name: 'IDFC FIRST Bank' }, { name: 'Bajaj Finserv' }, { name: 'Tata Capital' },
];
export const LOAN_TYPES = ['Personal loan', 'Overdraft', 'Insta loan', 'Pocket loan'];
export const SCHEMES = ['Fresh loan', 'Pre-approved offer', 'Balance transfer', 'Top-up on existing loan'];
export const STAGES = ['Consent sent', 'Docs follow-up', 'Underwriting', 'Approved', 'Disbursed'];
export const END_MARKS = { rejected: 'Rejected', dropped: 'Dropped' };
export const REASONS = ['Documents pending', 'File with credit team', 'Awaiting customer consent', 'Income mismatch', 'Low CIBIL score', 'Customer not reachable'];

export const CALL_RECORDINGS = [
  { by: 'Kajal', at: '16 Nov 2026, 10:29 AM', duration: '0m 18s' },
  { by: 'Kajal', at: '15 Nov 2026, 06:52 PM', duration: '3m 41s' },
  { by: 'Anurag Mandal', at: '14 Nov 2026, 11:05 AM', duration: '6m 02s' },
];

export const DISPOSITIONS = [
  { name: 'Kajal', type: 'Agent', feedback: 'notContactable', sub: 'Call disconnected', followUp: '—', comment: 'CD', createdAt: '16 Nov 2026, 10:29 AM' },
];

const OCCUPATION_MAP = { Salaried: 'Salaried', 'Self employed': 'Self-employed', 'Business owner': 'Self-emp (OnCA)' };

/** Full profile for a lead: list data from leads.js plus invented details. */
export function leadProfile(id) {
  const lead = findLead(id);
  const [city, state] = lead.city.split(', ');
  const first = lead.name.split(' ')[0].toLowerCase();
  const last = (lead.name.split(' ')[1] || '').toLowerCase();
  return {
    id: lead.id,
    ref: lead.ref,
    name: lead.name,
    feedback: LEAD_FEEDBACK_MAP[lead.feedback] || 'notContactable',
    values: {
      salutation: /[ai]$/.test(lead.name.split(' ')[0]) ? 'Ms' : 'Mr',
      fullName: lead.name,
      mobile: lead.mobile,
      altMobile: '',
      email: `${first}${last ? `.${last}` : ''}${lead.id.slice(-2)}@gmail.com`,
      pan: '',
      dob: '1996-03-12',
      occupation: OCCUPATION_MAP[lead.occupation] || 'Salaried',
      company: '',
      income: lead.income.replace(/[^\d]/g, ''),
      experience: '',
      loanAmount: '',
      pincode: { Bangalore: '560034', Pune: '411014', Lucknow: '226010', Chennai: '600042', Jaipur: '302017' }[city] || '517325',
      city,
      state,
    },
  };
}
