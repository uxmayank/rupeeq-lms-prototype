// Sample appointment-marked leads for the Appointments screen. Example records only — not real customers.
// date      appointment date (YYYY-MM-DD) · time  appointment time
// markedOn  day the appointment was marked / lead allocated ("Since …") — the toolbar date range filters on this
export const AGENTS = ['Anurag Mandal', 'Shubham Verma', 'Priya Nair', 'Rahul Sharma', 'Neha Kapoor'];

export const APPOINTMENT_STATUS = {
  fixed:       { label: 'Appointment fixed', chip: 'information' },
  rescheduled: { label: 'Rescheduled',       chip: 'notice' },
};

export const appointments = [
  { id: '43517865', ref: 'RQ10987452', name: 'Nanhi Gupta',     mobile: '98765*****', date: '2026-11-27', time: '11:30 AM', city: 'New Delhi, Delhi',        agent: 'Anurag Mandal', markedOn: '2026-11-24', income: 50000,  occupation: 'Salaried',      status: 'fixed' },
  { id: '43517902', ref: 'RQ10987513', name: 'Ankit Rawat',     mobile: '99104*****', date: '2026-11-27', time: '02:00 PM', city: 'Gurugram, Haryana',       agent: 'Shubham Verma', markedOn: '2026-11-25', income: 65000,  occupation: 'Salaried',      status: 'fixed' },
  { id: '43518044', ref: 'RQ10987640', name: 'Abhishek Kumar',  mobile: '97173*****', date: '2026-11-28', time: '10:00 AM', city: 'Pune, Maharashtra',       agent: 'Shubham Verma', markedOn: '2026-11-25', income: 42000,  occupation: 'Salaried',      status: 'rescheduled' },
  { id: '43518117', ref: 'RQ10987702', name: 'Reena Sharma',    mobile: '98110*****', date: '2026-11-28', time: '04:30 PM', city: 'Noida, Uttar Pradesh',    agent: 'Priya Nair',    markedOn: '2026-11-26', income: 80000,  occupation: 'Self employed', status: 'fixed' },
  { id: '43518230', ref: 'RQ10987815', name: 'Rohit Malhotra',  mobile: '88267*****', date: '2026-11-29', time: '12:15 PM', city: 'Jaipur, Rajasthan',       agent: 'Priya Nair',    markedOn: '2026-11-26', income: 38000,  occupation: 'Salaried',      status: 'fixed' },
  // Marked before the default range — shown when the date range is widened
  { id: '43516620', ref: 'RQ10986211', name: 'Kavita Joshi',    mobile: '96501*****', date: '2026-11-26', time: '03:00 PM', city: 'Indore, Madhya Pradesh',  agent: 'Rahul Sharma',  markedOn: '2026-11-23', income: 55000,  occupation: 'Salaried',      status: 'rescheduled' },
  { id: '43516488', ref: 'RQ10986079', name: 'Suresh Patil',    mobile: '90280*****', date: '2026-11-25', time: '11:00 AM', city: 'Nashik, Maharashtra',     agent: 'Neha Kapoor',   markedOn: '2026-11-22', income: 72000,  occupation: 'Self employed', status: 'fixed' },
  { id: '43516301', ref: 'RQ10985890', name: 'Meenakshi Rao',   mobile: '94480*****', date: '2026-11-30', time: '05:15 PM', city: 'Bengaluru, Karnataka',    agent: 'Anurag Mandal', markedOn: '2026-11-21', income: 120000, occupation: 'Salaried',      status: 'rescheduled' },
  { id: '43516112', ref: 'RQ10985703', name: 'Imran Qureshi',   mobile: '98300*****', date: '2026-11-24', time: '01:30 PM', city: 'Kolkata, West Bengal',    agent: 'Rahul Sharma',  markedOn: '2026-11-20', income: 46000,  occupation: 'Salaried',      status: 'fixed' },
  { id: '43515987', ref: 'RQ10985578', name: 'Lakshmi Menon',   mobile: '94470*****', date: '2026-12-01', time: '10:30 AM', city: 'Kochi, Kerala',           agent: 'Neha Kapoor',   markedOn: '2026-11-19', income: 88000,  occupation: 'Salaried',      status: 'fixed' },
  { id: '43515760', ref: 'RQ10985351', name: 'Harpreet Singh',  mobile: '98140*****', date: '2026-12-02', time: '06:00 PM', city: 'Ludhiana, Punjab',        agent: 'Shubham Verma', markedOn: '2026-11-18', income: 150000, occupation: 'Self employed', status: 'fixed' },
  { id: '43515644', ref: 'RQ10985235', name: 'Deepa Chatterjee',mobile: '90070*****', date: '2026-11-23', time: '12:00 PM', city: 'Howrah, West Bengal',     agent: 'Priya Nair',    markedOn: '2026-11-17', income: 34000,  occupation: 'Salaried',      status: 'rescheduled' },
];
