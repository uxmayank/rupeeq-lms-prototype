// Sample data shared by screens. Example records only — not real customers.
import { teamLeads } from './team-leads.js';

export const FEEDBACK = {
  converted:    { label: 'Converted',    chip: 'positive' },
  notEligible:  { label: 'Not Eligible', chip: 'negative' },
  disconnected: { label: 'Disconnected', chip: 'notice' },
  followUp:     { label: 'Follow Up',    chip: 'information' },
  interested:   { label: 'Interested',   chip: 'primary' },
  notContacted: { label: 'Not contacted', chip: 'neutral' },
};

export const leads = [
  { id: '43038567', ref: 'RQ10984794', name: 'Anil Singh',    date: '20 Nov 2026', time: '10:42 AM', city: 'Bangalore, Karnataka', occupation: 'Self employed', mobile: '98765*****', income: '₹23,000', feedback: 'converted' },
  { id: '43038568', ref: 'RQ10984795', name: 'Priya Sharma',  date: '20 Nov 2026', time: '11:05 AM', city: 'Pune, Maharashtra',    occupation: 'Salaried',      mobile: '99001*****', income: '₹48,000', feedback: 'notEligible' },
  { id: '43038569', ref: 'RQ10984796', name: 'Rahul Verma',   date: '21 Nov 2026', time: '09:18 AM', city: 'Lucknow, Uttar Pradesh', occupation: 'Self employed', mobile: '98110*****', income: '₹31,500', feedback: 'disconnected' },
  { id: '43038570', ref: 'RQ10984797', name: 'Sneha Iyer',    date: '21 Nov 2026', time: '02:40 PM', city: 'Chennai, Tamil Nadu',  occupation: 'Salaried',      mobile: '97400*****', income: '₹62,000', feedback: 'disconnected' },
  { id: '43038571', ref: 'RQ10984798', name: 'Mohit Gupta',   date: '22 Nov 2026', time: '12:15 PM', city: 'Jaipur, Rajasthan',    occupation: 'Business owner', mobile: '98290*****', income: '₹85,000', feedback: 'followUp' },
];

// Team-leads feedback keys → the keys used here
const TEAM_TO_LEAD_FEEDBACK = { callDisconnect: 'disconnected', notInterested: 'notEligible', notContactable: 'notContacted', noFeedback: 'notContacted' };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Find a lead by ID — the dashboard sample first, then My Team Leads (including leads created in this session). */
export function findLead(id) {
  const own = leads.find((l) => l.id === id);
  if (own) return own;
  const t = teamLeads.find((l) => l.id === id);
  if (!t) return leads[0];
  const [y, m, d] = t.date.split('-').map(Number);
  return {
    ...t,
    date: `${d} ${MONTHS[m - 1]} ${y}`,
    income: t.income ? `₹${t.income.toLocaleString('en-IN')}` : '',
    feedback: TEAM_TO_LEAD_FEEDBACK[t.feedback] || t.feedback,
  };
}
