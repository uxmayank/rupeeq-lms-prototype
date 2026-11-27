// FAQs — rebuttals for common customer objections on Overdraft (OD) calls.
// Figma: Final Screens › LMS / FAQs / Dispositions (117:28376) and the four category tabs.
// `answers` holds one or more "SAY THIS" options; `pending` marks an objection with no rebuttal yet.

export const CATEGORIES = {
  need: 'Need & interest',
  rates: 'Rates & fees',
  usage: 'Using OD',
  trust: 'Trust & privacy',
  process: 'Process & documents',
};

// Tabs on the FAQs screen. `category: null` shows every question.
export const FAQ_TABS = [
  { id: 'dispositions',  label: 'Dispositions',    category: null },
  { id: 'need-interest', label: 'Need & Interest', category: 'need' },
  { id: 'rate-fees',     label: 'Rate & Fees',     category: 'rates' },
  { id: 'using-od',      label: 'Using OD',        category: 'usage' },
  { id: 'trust-privacy', label: 'Trust & Privacy', category: 'trust' },
];

export const faqs = [
  {
    id: 1, category: 'need', top10: true,
    question: '“Abhi koi loan ki requirement nahi hai.”',
    answers: [
      'Main samajh pa raha hoon, lekin batana chahunga ki Overdraft Facility ek achha option hai — aap ise financial backup ki tarah use kar sakte hain. Is facility mein aapko sirf utilized amount par hi interest pay karna hota hai, baaki amount par nahi. Aur jaisa maine bataya, ye loan nahi hai, isliye aapko koi EMI pay nahi karni hai.',
      'Main samajh pa raha hoon sir ki aapko abhi loan ki requirement nahi hai, lekin agar future mein loan ki zaroorat hui aur us time possibility nahi bani, to aapko problem face karni pad sakti hai. Abhi best part ye hai ki bank khud saamne se aapko loan offer kar raha hai.',
    ],
    tip: 'If the customer still says no: “No issue, main aapko kuch time baad ek baar call kar lunga/lungi.” Confirm a convenient time for a call back.',
  },
  {
    id: 2, category: 'need', top10: true,
    question: '“Mera already loan chal raha hai.”',
    answers: [
      'Alright sir, main aapko aapke debt ko ek single, low-interest loan mein consolidate karne ki best facility guide kar deta hoon.',
      'Main samajh sakta hoon ki aapke loans chal rahe hain, jismein aapko principal aur interest dono pay karna pad raha hai. OD ke saath aapko sirf interest pay karna hoga, jo PL ke comparison mein almost 50% kam padega. Saath hi jo credit limit milegi, usse aap apne existing loan ka outstanding pay karke unhe close bhi kar sakte hain.',
    ],
    tip: 'Suggest the Balance Transfer facility.',
  },
  {
    id: 3, category: 'rates', top10: false,
    question: '“Iska ROI kya hoga?”',
    answers: [
      'Is facility mein aapko sirf utilized amount par interest pay karna hota hai, aur ye reducing balance method par kaam karta hai. Interest 1.25% per month rahega. Example: agar aap apni assigned limit se ₹1,00,000 withdraw karke 30 din use karte hain, to aapko 30 din ka sirf ₹1,250 interest dena hoga — wo bhi sirf utilized amount par, poore loan amount par nahi.',
    ],
  },
  {
    id: 4, category: 'need', top10: true,
    question: '“Sochne ka time chahiye, family se confirm karke bataunga/bataungi.”',
    answers: [
      'Bilkul samajh sakta hoon! Saath hi batana chahunga ki abhi ye aapki profile ke according best offer hai (explain ROI, benefits & features). Hum dusre options bhi discuss kar sakte hain jo aapki requirement ke liye better ho sakte hain. Main shaam ko aapko ek baar call kar leta hoon.',
      'Mujhe lagta hai aapko abhi bhi kuch doubt hai — please discuss kijiye, kyunki aapki query resolve karne ke liye main best person hoon. Feel free to ask.',
    ],
    tip: 'Otherwise, confirm a convenient time for a call back.',
  },
  {
    id: 5, category: 'usage', top10: true,
    question: '“Kya main Overdraft se paise nikal sakta hoon?”',
    answers: [
      'Haan, Overdraft mein aapko ek credit limit milti hai. Aap apne virtual account mein login karke, account transfer ke through kabhi bhi apni available limit se paise nikal sakte hain — bina kisi extra charges ke.',
    ],
  },
  {
    id: 6, category: 'need', top10: false,
    question: '“Main abhi koi EMI burden nahi lena chahta, main bike/car ke liye savings prefer karta hoon.”',
    answers: [],
    pending: 'Rebuttal not added yet. Add the recommended response for this objection.',
  },
  {
    id: 7, category: 'trust', top10: false,
    question: '“Meri call kyun record kar rahe ho?”',
    answers: [
      'Main aapka concern samajh sakta hoon. Aapki call training & quality purposes ke liye record ki jaati hai, jisse hume apni services behtar banane mein madad milti hai. Ye customer safety ke liye bhi zaroori hai (as per TRAI guidelines). Saath hi, isse main chahkar bhi aapse koi mis-commitment nahi kar paunga.',
    ],
  },
  {
    id: 8, category: 'usage', top10: true,
    question: '“Main OD kyun loon, mere paas to credit card hai?”',
    answers: [
      'Sir batana chahunga, credit card par sabse zyada interest lagta hai — around 42–45% — aur late payment aur other charges bhi kaafi high hote hain. Credit card transactions ke liye hai, cash nikalne ke liye nahi, kyunki cash withdrawal par high charges lagte hain. OD mein aap amount directly apne salary account mein transfer karke cash ki tarah use kar sakte hain.',
    ],
  },
  {
    id: 9, category: 'rates', top10: false,
    question: '“Reducing balance method kya hai?”',
    answers: [
      'Is method mein interest original assigned limit par nahi, balki har payment ke baad bache hue outstanding balance par calculate hota hai. Jaise-jaise aap payment karte jaayenge, agle mahine ka interest remaining balance par lagega, principal amount par nahi.',
    ],
  },
  {
    id: 10, category: 'rates', top10: true,
    question: '“Processing fee kya hai?”',
    answers: [
      'Sir, ye one-time fee hai jo bank OD disburse karne ke liye charge karta hai. Ye 1% se 5% tak hoti hai, aur customer profile aur OD limit par depend karti hai.',
    ],
  },
  {
    id: 11, category: 'trust', top10: true,
    question: '“Mujhe apni personal information share karne mein thoda uncomfortable lag raha hai.”',
    answers: [
      'Main aapki privacy samajhta hoon. Aap jo bhi information denge, wo aapke aur bank ke beech bilkul confidential rahegi. Jaisa aap jaante hi honge, banks aapki personal information protect karne ke liye strict data security measures follow karte hain.',
    ],
  },
  {
    id: 12, category: 'rates', top10: false,
    question: '“Mujhe market mein better deals mil rahi hain.”',
    answers: [
      'Agreed sir/ma’am. Hum aapko competitive rates ke saath flexible repayment options bhi dete hain, aur apne customers ki satisfaction ka poora khayal rakhte hain.',
    ],
    tip: 'Give examples of the OD facility, part-payment benefits and the banks’ lock-in period conditions.',
  },
  {
    id: 13, category: 'trust', top10: true,
    question: '“Mujhe credit history ka tension hai.”',
    answers: [
      'Hum aapki credit history carefully evaluate karenge. Standard guidelines ke hisaab se, kisi bhi financial process mein bank ek baar credit history check karta hai, jisse ek enquiry show hoti hai. Ye aapki loan history aur timely payments ensure karne ke liye kiya jaata hai. Phir bhi agar koi concern hai, to hum use samajhkar aapko best possible solution denge.',
    ],
  },
  {
    id: 14, category: 'need', top10: false,
    question: '“Mere paas kaafi savings hai, loan ki zaroorat nahi hai.”',
    answers: [
      'Samajh sakta hoon. Lekin savings ko emergency fund ke liye rakhna hi better hota hai. OD facility se aap apne goals poore kar sakte hain aur savings untouched rakh sakte hain, kyunki ismein sirf utilized amount par interest dena hota hai. Aap savings ki FD karke us interest se OD ka payment bhi kar sakte hain.',
    ],
  },
  {
    id: 15, category: 'trust', top10: false,
    question: '“Mujhe lagta hai online apply karna safe nahi hai.”',
    answers: [
      'Aapki personal information completely secure hai — hum aapki safety ko poori priority dete hain. Online application aapki convenience ke liye hai: aap kabhi bhi, kahin se bhi apply kar sakte hain aur jaldi response paa sakte hain. Ye poora process bank/NBFC ki taraf se hi hota hai.',
    ],
  },
  {
    id: 16, category: 'process', top10: false,
    question: '“Loan process mein bahut saare documents submit karne padenge.”',
    answers: [
      'Humne application process simple banaya hai — sirf basic documents ki zaroorat hoti hai. Hum aapko document checklist denge aur har step par guide karenge.',
    ],
    tip: 'Share the list of documents needed to complete the process.',
  },
  {
    id: 17, category: 'need', top10: true,
    question: '“Loan lene se mera financial burden badh jaayega.”',
    answers: [
      'Hum flexible repayment options offer karte hain. Part payment ke through aap apne budget ke hisaab se ₹100 se zyada kitni bhi amount, kitni bhi baar pay kar sakte hain — bina kisi extra charges ke.',
    ],
  },
  {
    id: 18, category: 'usage', top10: true,
    question: '“Overdraft facility ka use karna mushkil hoga.”',
    answers: [
      'Overdraft facility ka use bahut aasan hai. Aap app ke through easily funds access kar sakte hain, aur hum aapko har step par guide karenge. Ye Paytm wallet jaisa hai — jaise wallet mein login karke fund transfer karte hain, waise hi OD account mein login karke easily fund transfer kar sakte hain.',
    ],
  },
];

// Sidebar · Quick facts
export const QUICK_FACTS = [
  { label: 'Interest', value: '1.25% per month, only on the amount used' },
  { label: 'Method', value: 'Reducing balance' },
  { label: 'Example', value: '₹1,00,000 used for 30 days = ₹1,250 interest' },
  { label: 'Processing fee', value: '1%–5% one time, based on profile and limit' },
  { label: 'Part payment', value: 'Any amount over ₹100, any number of times, no extra charges' },
  { label: 'Withdrawals', value: 'Anytime from the OD account, no extra charges' },
  { label: 'Credit card interest', value: 'Around 42–45%, for comparison' },
];

// Sidebar · Top 10 FAQs (short label → question id)
export const TOP_10 = [
  { label: 'No loan requirement right now', id: 1 },
  { label: 'Already has a running loan', id: 2 },
  { label: 'Needs time, will ask family', id: 4 },
  { label: 'Can I withdraw from OD?', id: 5 },
  { label: 'Why OD if I have a credit card?', id: 8 },
  { label: 'What is the processing fee?', id: 10 },
  { label: 'Not comfortable sharing info', id: 11 },
  { label: 'Worried about credit history', id: 13 },
  { label: 'Loan will add financial burden', id: 17 },
  { label: 'OD will be hard to use', id: 18 },
];
