// Notifications panel — example notifications only, not real customers.
// Figma: Final Screens › Prototype › Notifications panel (199:56313).
// tone → icon badge colour; href → where clicking the notification goes; action → optional button.
export const NOTIFICATIONS = [
  { id: 'n1', day: 'Today', icon: 'bank', tone: 'success', title: '₹4,20,000 disbursed for Niteen Dalavi', meta: 'Lead 43379184 · Ankit Singh’s team', time: '10m', unread: true, href: '#team-stb' },
  { id: 'n2', day: 'Today', icon: 'alert-triangle', tone: 'warning', title: '3 follow-ups are overdue', meta: 'Kaushik Patel, Deepak Shahi +1 · Prabhat’s team', time: '35m', unread: true, href: '#follow-ups', action: 'Review follow-ups' },
  { id: 'n3', day: 'Today', icon: 'calendar', tone: 'brand', title: 'Appointment at 4:30 PM today', meta: 'Satyanarayan Sahoo · Delhi NCR', time: '1h', unread: true, href: '#appointments' },
  { id: 'n4', day: 'Today', icon: 'user-plus', tone: 'brand', title: '5 new leads assigned to your team', meta: 'PL campaign · Mumbai, Delhi NCR', time: '2h', unread: true, href: '#team-leads' },
  { id: 'n5', day: 'Yesterday', icon: 'trophy', tone: 'success', title: 'Ankit Singh crossed ₹80L in approvals', meta: 'Top team leader this week', time: '1d', unread: false, href: '#dashboard' },
  { id: 'n6', day: 'Yesterday', icon: 'x-circle', tone: 'error', title: 'HDFC Bank rejected Vashu Kachhavah’s application', meta: 'Reason: low credit score', time: '1d', unread: false, href: '#team-stb' },
];
