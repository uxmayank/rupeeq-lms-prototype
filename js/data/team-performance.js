// Example approvals vs disbursement per team leader, in ₹ lakh. Example figures only.
// Weekly matches Figma (Bar chart / Approvals vs disbursement, 111:8802).
export const TEAM_LEADERS = ['Ankit Singh', 'Priyanshu Jha', 'Prabhat', 'Ravikant', 'Arman Ansari', 'Rohit Verma'];

export const TEAM_PERFORMANCE = {
  Daily: {
    subtitle: 'By team leader · Today',
    approved:  [14.5, 11, 9.5, 7, 6.5, 4.8],
    disbursed: [9, 8.5, 8, 7, 5, 3.2],
  },
  Weekly: {
    subtitle: 'By team leader',
    approved:  [83, 61, 57.5, 41, 38.5, 30],
    disbursed: [53, 47, 49.5, 41, 38.5, 24],
  },
  Monthly: {
    subtitle: 'By team leader · This month',
    approved:  [326, 248, 231, 172, 158, 119],
    disbursed: [271, 205, 198, 160, 141, 92],
  },
  Quarterly: {
    subtitle: 'By team leader · This quarter',
    approved:  [912, 704, 655, 498, 463, 341],
    disbursed: [768, 590, 571, 452, 417, 276],
  },
};
