// Example approvals vs disbursement per team leader, in ₹ lakh. Example figures only.
// Weekly matches Figma (Bar chart / Approvals vs disbursement, 111:8802) plus two more team leaders.
export const TEAM_LEADERS = ['Ankit Singh', 'Priyanshu Jha', 'Prabhat', 'Ravikant', 'Arman Ansari', 'Rohit Verma', 'Sunil Yadav', 'Deepak Shahi'];

export const TEAM_PERFORMANCE = {
  Daily: {
    subtitle: 'By team leader · Today',
    approved:  [14.5, 11, 9.5, 7, 6.5, 4.8, 4.2, 3.5],
    disbursed: [9, 8.5, 8, 7, 5, 3.2, 3.6, 2.4],
  },
  Weekly: {
    subtitle: 'By team leader',
    approved:  [83, 61, 57.5, 41, 38.5, 30, 26.5, 22],
    disbursed: [53, 47, 49.5, 41, 38.5, 24, 21, 18.5],
  },
  Monthly: {
    subtitle: 'By team leader · This month',
    approved:  [326, 248, 231, 172, 158, 119, 104, 88],
    disbursed: [271, 205, 198, 160, 141, 92, 85, 71],
  },
  Quarterly: {
    subtitle: 'By team leader · This quarter',
    approved:  [912, 704, 655, 498, 463, 341, 297, 251],
    disbursed: [768, 590, 571, 452, 417, 276, 243, 205],
  },
};
