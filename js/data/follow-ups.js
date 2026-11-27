// Sample follow-up leads for the Follow ups screen. Example records only — not real customers.
// followUp   follow-up date (YYYY-MM-DD) + time · since  allocation date · comment  last comment (by, on)
export const FOLLOW_UP_FEEDBACK = ['Call Disconnect', 'Follow Up', 'Converted', 'Not Interested', 'Not Contactable', 'Not Eligible'];

export const SUB_FEEDBACK = {
  callBack:   { label: 'Call back',         chip: 'notice' },
  interested: { label: 'Interested',        chip: 'positive' },
  documents:  { label: 'Documents pending', chip: 'information' },
  notReached: { label: 'Not reachable',     chip: 'neutral' },
};

const r = (id, ref, name, city, date, time, comment, by, on, agent, since, income, occupation, subFeedback, feedback = 'Follow Up', qa = 72, fatal = false) => ({
  id, ref, name, city, date, time, comment: { text: comment, by, on }, agent, since, income, occupation, subFeedback, feedback, qa, fatal,
});

export const followUps = [
  // Today — 27 Nov 2026
  r('6757739',  'RQ427786',    'G Krishna',          '',              '2026-11-27', '09:30 AM', 'VM, call back from Bajaj again',          'Anurag', '2026-11-12', 'Tushar',        '2026-04-06', 250000, 'Salaried',      'callBack', 'Follow Up', 64),
  r('3980223',  'RQ30485573',  'Bheem Meena',        'Bharatpur',     '2026-11-27', '10:00 AM', 'Saying will take society loan',           'Anurag', '2026-11-24', 'Tushar',        '2025-11-05', 100000, 'Salaried',      'callBack', 'Follow Up', 81),
  r('10742187', 'RQ88351898',  'Satish',             'Hisar',         '2026-11-27', '10:00 AM', 'CD upfront, call back evening',           'Anurag', '2026-11-26', 'Tushar',        '2026-02-28', 54000,  'Salaried',      'callBack', 'Follow Up', 45, true),
  r('13672801', 'RQ143629426', 'Dhandu Venkatap',    'Bhimavaram',    '2026-11-27', '10:00 AM', 'Ringing, call back Saturday (salary)',    'Anurag', '2026-11-26', 'Tushar',        '2026-04-28', 110000, 'Salaried',      'interested', 'Follow Up', 90),
  r('13703884', 'RQ143625716', 'Kothule Vimal R',    'Beed',          '2026-11-27', '10:00 AM', 'Customer discussed with the local bank',  'Anurag', '2026-11-23', 'Tushar',        '2026-04-30', 150000, 'Salaried',      'interested', 'Follow Up', 77),
  r('13780894', 'RQ57553695',  'Sushil Kumar',       'Kolkata',       '2026-11-27', '10:00 AM', 'Needs ₹50k, no existing loan',            'Anurag', '2026-11-19', 'Tushar',        '2026-05-14', 829291, 'Salaried',      'callBack', 'Follow Up', 58),
  r('13801265', 'RQ57610432',  'Pooja Yadav',        'Varanasi',      '2026-11-27', '11:15 AM', 'Asked for EMI options on 3 years',        'Priya',  '2026-11-25', 'Priya Nair',    '2026-06-02', 46000,  'Salaried',      'interested', 'Follow Up', 83),
  r('13812940', 'RQ57655018',  'Arjun Reddy',        'Warangal',      '2026-11-27', '11:45 AM', 'Will share salary slips tomorrow',        'Priya',  '2026-11-26', 'Priya Nair',    '2026-06-11', 72000,  'Salaried',      'documents', 'Follow Up', 69),
  r('13820077', 'RQ57690341',  'Farhan Sheikh',      'Aurangabad',    '2026-11-27', '12:30 PM', 'Busy, call after lunch',                  'Shubham','2026-11-26', 'Shubham Verma', '2026-07-19', 38000,  'Self employed', 'callBack', 'Follow Up', 52),
  r('13834512', 'RQ57722905',  'Sunita Devi',        'Patna',         '2026-11-27', '01:00 PM', 'Husband will decide, call back',          'Shubham','2026-11-22', 'Shubham Verma', '2026-07-30', 41000,  'Salaried',      'callBack', 'Follow Up', 61),
  r('13841196', 'RQ57741188',  'Manoj Tiwari',       'Gorakhpur',     '2026-11-27', '02:15 PM', 'Comparing offer with HDFC',               'Rahul',  '2026-11-25', 'Rahul Sharma',  '2026-08-08', 95000,  'Salaried',      'interested', 'Follow Up', 88),
  r('13855340', 'RQ57783226',  'Anjali Deshmukh',    'Nagpur',        '2026-11-27', '03:00 PM', 'Shop owner, needs ₹3L for stock',         'Rahul',  '2026-11-21', 'Rahul Sharma',  '2026-08-21', 180000, 'Self employed', 'interested', 'Follow Up', 74),
  r('13862218', 'RQ57801947',  'Vikram Choudhary',   'Jodhpur',       '2026-11-27', '04:00 PM', 'PAN mismatch, re-verify',                 'Anurag', '2026-11-24', 'Tushar',        '2026-09-03', 67000,  'Salaried',      'documents', 'Follow Up', 40, true),
  r('13870455', 'RQ57829310',  'Rekha Pillai',       'Thrissur',      '2026-11-27', '05:30 PM', 'Call back after office hours',            'Priya',  '2026-11-26', 'Priya Nair',    '2026-09-17', 58000,  'Salaried',      'callBack', 'Follow Up', 79),
  r('13878126', 'RQ57850077',  'Nitin Agarwal',      'Agra',          '2026-11-27', '06:00 PM', 'Switched off twice',                      'Shubham','2026-11-25', 'Shubham Verma', '2026-10-01', 49000,  'Salaried',      'notReached', 'Call Disconnect', 35),
  r('13880341', 'RQ57856612',  'Shalini Bose',       'Siliguri',      '2026-11-27', '06:30 PM', 'Cut the call midway',                     'Rahul',  '2026-11-26', 'Rahul Sharma',  '2026-10-09', 53000,  'Salaried',      'notReached', 'Call Disconnect', 47),
  // Tomorrow and later
  r('13884902', 'RQ57871459',  'Gaurav Saxena',      'Bareilly',      '2026-11-28', '10:30 AM', 'Will confirm loan amount tomorrow',       'Anurag', '2026-11-27', 'Tushar',        '2026-10-14', 62000,  'Salaried',      'callBack', 'Follow Up', 70),
  r('13889217', 'RQ57880364',  'Divya Nair',         'Kozhikode',     '2026-11-28', '12:00 PM', 'Needs top-up on existing loan',           'Priya',  '2026-11-26', 'Priya Nair',    '2026-10-20', 84000,  'Salaried',      'interested', 'Follow Up', 86),
  r('13893570', 'RQ57894121',  'Rakesh Jha',         'Darbhanga',     '2026-11-28', '03:45 PM', 'Travelling, call Saturday',               'Rahul',  '2026-11-25', 'Rahul Sharma',  '2026-10-22', 39000,  'Self employed', 'callBack', 'Follow Up', 55),
  r('13897044', 'RQ57903388',  'Komal Khanna',       'Chandigarh',    '2026-11-29', '11:00 AM', 'Uploading bank statement',                'Shubham','2026-11-26', 'Shubham Verma', '2026-10-25', 112000, 'Salaried',      'documents', 'Follow Up', 91),
  r('13901682', 'RQ57915520',  'Ramesh Gowda',       'Mysuru',        '2026-11-30', '10:00 AM', 'Interested in 5 year tenure',             'Anurag', '2026-11-27', 'Tushar',        '2026-10-29', 76000,  'Salaried',      'interested', 'Follow Up', 80),
  r('13905519', 'RQ57927843',  'Swati Kulkarni',     'Kolhapur',      '2026-12-01', '02:30 PM', 'Waiting for appraisal letter',            'Priya',  '2026-11-26', 'Priya Nair',    '2026-11-02', 69000,  'Salaried',      'documents', 'Follow Up', 73),
  r('13909830', 'RQ57938006',  'Amit Thakur',        'Shimla',        '2026-12-02', '04:00 PM', 'Call back next week',                     'Rahul',  '2026-11-24', 'Rahul Sharma',  '2026-11-05', 57000,  'Salaried',      'callBack', 'Follow Up', 66),
  r('13912477', 'RQ57944790',  'Neelam Pandey',      'Prayagraj',     '2026-12-03', '11:30 AM', 'Did not pick up',                         'Shubham','2026-11-26', 'Shubham Verma', '2026-11-09', 44000,  'Salaried',      'notReached', 'Not Contactable', 30),
  // Overdue
  r('13744210', 'RQ57460318',  'Sanjay Mishra',      'Kanpur',        '2026-11-26', '05:00 PM', 'Missed call back, try again',             'Anurag', '2026-11-25', 'Tushar',        '2026-05-03', 61000,  'Salaried',      'callBack', 'Follow Up', 50),
  r('13751836', 'RQ57478502',  'Preeti Saini',       'Meerut',        '2026-11-26', '11:00 AM', 'Asked to call on 26th',                   'Priya',  '2026-11-20', 'Priya Nair',    '2026-05-19', 48000,  'Salaried',      'callBack', 'Follow Up', 62),
  r('13760492', 'RQ57493377',  'Yusuf Khan',         'Bhopal',        '2026-11-25', '03:30 PM', 'Will apply after Diwali bonus',           'Rahul',  '2026-11-18', 'Rahul Sharma',  '2026-06-07', 93000,  'Salaried',      'interested', 'Follow Up', 84),
  r('13766013', 'RQ57507741',  'Bhavna Patel',       'Surat',         '2026-11-24', '12:45 PM', 'Business turnover docs pending',          'Shubham','2026-11-22', 'Shubham Verma', '2026-06-25', 210000, 'Self employed', 'documents', 'Follow Up', 75),
  r('13771159', 'RQ57521906',  'Karan Mehta',        'Vadodara',     '2026-11-24', '10:15 AM', 'Converted via branch',                    'Anurag', '2026-11-23', 'Tushar',        '2026-07-02', 135000, 'Salaried',      'interested', 'Converted', 95),
  r('13774620', 'RQ57530215',  'Sarita Kumari',      'Ranchi',        '2026-11-23', '04:45 PM', 'Not interested anymore',                  'Rahul',  '2026-11-21', 'Rahul Sharma',  '2026-07-11', 36000,  'Salaried',      'notReached', 'Not Interested', 42),
  r('13779384', 'RQ57544870',  'Ajay Rathore',       'Udaipur',       '2026-11-23', '01:15 PM', 'CIBIL below 650',                         'Priya',  '2026-11-20', 'Priya Nair',    '2026-07-24', 29000,  'Self employed', 'notReached', 'Not Eligible', 38, true),
];
