// Call scripts. Figma: Final Screens › LMS / Script / Flexi OD (117:29313), ACE / English (117:29602),
// ACE / Hindi (117:29875). Words in [square brackets] are blanks and render in brand purple.
//
// Step blocks:
//   { type: 'say', text }              line to read out (purple rule on the left)
//   { type: 'branch', label, text }    conditional line, with a blue chip
//   { type: 'example', text }          worked example (purple panel)
//   { type: 'note', text }             note for the agent (amber panel)
//   { type: 'questions', items }       numbered questions to ask (purple rule)
//   { type: 'list', items }            numbered list for the agent

const CHECK_BEFORE_CALL = {
  title: 'Check before the call', subtitle: 'From the RupeeQ ACE database', type: 'checklist',
  items: ['Credit score', 'Location', 'PL running: no. of loans and outstanding', 'Credit card running: outstanding', 'HL running: outstanding'],
};

const ACE_KEY_NUMBERS = {
  title: 'Key numbers', subtitle: 'Quote these exactly on the call', type: 'numbers',
  rows: [
    ['Max. OD limit', '₹50L, no security'],
    ['OD limit', '22× net salary'],
    ['Interest (monthly reducing)', '1.20%'],
    ['Interest (daily reducing)', '0.04%'],
    ['₹1L used for 30 days', '₹1,250'],
    ['₹1L used for 15 days', '₹625'],
    ['Processing fee', '1.5%–3%'],
    ['Credit card revolve', '3% / month'],
    ['Min. salary for OD', '₹50,000'],
  ],
};

const ACE_DOCUMENTS = {
  title: 'Documents required', subtitle: 'Share after the eligibility check', type: 'checklist',
  items: ['Salary slips (last 3 months)', 'Bank statements (last 3 months)', 'Aadhaar card and PAN card', '1 passport-size photograph', 'Address proof'],
};

const ACE_SIDEBAR = [CHECK_BEFORE_CALL, ACE_KEY_NUMBERS, ACE_DOCUMENTS];

export const scripts = {
  'flexi-od': {
    label: 'Flexi OD script',
    language: 'Hinglish',
    meta: 'Bajaj Finance · Flexi Overdraft · 15 steps across 2 calls',
    sidebar: [
      {
        title: 'Key numbers', subtitle: 'Quote these exactly on the call', type: 'numbers',
        rows: [
          ['OD limit', '20–22× net salary'],
          ['Tenure', 'Up to 8 years'],
          ['Interest (monthly reducing)', '1.25%'],
          ['Interest (daily reducing)', '0.04%'],
          ['₹1L used for 30 days', '₹1,250'],
          ['₹1L used for 15 days', '₹625'],
          ['Cost per day', '₹42 per ₹1L'],
          ['Credit card cash', '3% / month'],
          ['Min. salary for OD', '₹40,000'],
        ],
      },
      {
        title: 'Details to capture', subtitle: 'Needed for the eligibility check', type: 'checklist',
        items: ['Net in-hand salary', 'Company full name', 'Designation', 'Full name as on PAN', 'Date of birth', 'Current pincode'],
      },
      {
        title: 'Documents required', subtitle: 'Ask on the callback', type: 'checklist',
        items: ['Salary slips (last 3 months)', 'Bank statements (last 3 months)', 'Aadhaar card and PAN card', '1 passport-size photograph', 'Address proof'],
      },
    ],
    steps: [
      { part: 'PART 1 · FIRST CALL', title: 'Greeting & introduction', blocks: [
        { type: 'say', text: 'Good morning / afternoon / evening Sir/Ma’am, mera naam [Your name] hai, main Bajaj Finance ki taraf se baat kar raha hoon. Kya meri baat [Customer name] se ho rahi hai?' },
      ] },
      { title: 'Why I’m calling', blocks: [
        { type: 'say', text: 'Sir/Ma’am, yeh call main aapko Bajaj Finserv ki taraf se ek unique financial backup plan ke baare mein inform karne ke liye kar raha hoon. Yeh ek Flexi Overdraft facility hai jo specially salaried professionals ke liye design ki gayi hai — jaise ki aap, [Customer name].' },
        { type: 'branch', label: 'If the customer says No', text: 'Main samajh sakta hoon sir, lekin main batana chahunga ki abhi tak ka yeh sabse achha financial backup plan hai, aur personal loan ki tarah ismein aapko koi EMI bhi nahi deni padegi. Agar aap mujhe 2 minute ka samay denge, to yeh offer aapke financial burden ko kam karne mein zaroor help karega.' },
        { type: 'say', text: 'Is facility ka naam ‘Overdraft Limit’ hai. Iska sabse bada benefit yeh hai ki aapko apni salary ka 20 se 22 guna tak ki limit di jaati hai, aur aap is limit ko jab chahein tab use kar sakte hain.' },
        { type: 'say', text: 'So it’s like having funds always available for you — for an emergency, a planned expense ya short-term financial needs — without applying for a loan every time. Yeh offer jaankar kaisa laga aapko, [Customer name]?' },
      ] },
      { title: 'Call recording notice', chip: { label: 'Mandatory', color: 'notice' }, blocks: [
        { type: 'say', text: 'Aage badhne se pehle batana chahunga Sir/Ma’am, yeh call quality aur training purpose ke liye record ki ja rahi hai.' },
      ] },
      { title: 'What is OD & how it works', blocks: [
        { type: 'say', text: 'Yeh koi personal loan nahi hai — balki ek unique financial backup facility hai, jo aapko 8 saal tak ke liye di jaati hai. Aapko sirf utilised amount par hi interest dena hota hai, woh bhi sirf utne dinon ke liye jitne din aap use karte hain.' },
        { type: 'example', text: 'Maan lijiye aapki net salary ₹50,000/month hai. Uske basis par aapko ₹10 lakh tak ki OD limit mil sakti hai. Agar 6 mahine baad kisi medical ya family expense ke liye ₹50,000 chahiye aur aap use sirf 10 din use karte hain, to sirf ₹100–150 ke around interest dena hoga. No EMI, no penalty, no stress.' },
      ] },
      { title: 'If the customer says Yes', blocks: [
        { type: 'say', text: 'Sir, jaisa maine bataya, yeh unique financial backup plan khaas taur par salaried logon ke liye taiyaar kiya gaya hai. Agar aap mind na karein, to kya main aapki monthly in-hand salary pooch sakta hoon?' },
        { type: 'note', text: 'Salary below ₹40k: the customer may not be eligible for OD — pitch a Personal Loan instead. ₹40k or more: continue with the OD pitch.' },
      ] },
      { title: 'USP 1 · Limit', blocks: [
        { type: 'say', text: 'Kyunki aapki salary [Salary] hai, isliye aapko [OD limit] (in-hand salary × 22) tak ki OD limit mil sakti hai. Yeh amount aap shaadi, home renovation, higher studies ya kisi medical emergency ke liye bhi use kar sakte hain.' },
      ] },
      { title: 'USP 2 · Interest', blocks: [
        { type: 'say', text: 'Agar aap apni ₹10 lakh ki limit mein se ₹1 lakh 30 din ke liye use karte hain, to aapko sirf ₹1,250 dene honge, aur 15 din ke liye sirf ₹625. Yeh 1.25% monthly reducing ya 0.04% daily reducing basis par calculate hota hai.' },
      ] },
      { title: 'USP 3 · Compared with a credit card', blocks: [
        { type: 'say', text: 'Sir, kya aap koi credit card use karte hain?' },
        { type: 'branch', label: 'If the customer says Yes', text: 'Agar aap credit card se cash nikalte hain, to aapko 3% monthly interest dena padta hai, jo saal ka 36% flat ROI banta hai. Wahin OD mein funds sirf ek click par available hote hain — woh bhi sirf ₹42 per day per lakh.' },
      ] },
      { title: 'Profile check', blocks: [
        { type: 'say', text: 'Sir/Ma’am, aage ki jaankari ke liye mujhe aapki basic eligibility check karni hogi.' },
        { type: 'questions', items: [
          'Aap kahan kaam karte hain? (company ka full name)',
          'Aapka designation kya hai?',
          'PAN card ke hisaab se aapka pura naam kya hai?',
          'Aapki date of birth kya hai?',
          'Aap abhi jahan rehte hain, us area ka pincode kya hai?',
        ] },
      ] },
      { title: 'Eligibility check', blocks: [
        { type: 'say', text: 'Sir, yeh ek zero-pressure financial tool hai jo unexpected emergencies ya planned expenses ke waqt aapko turant help karega. Main abhi aapki basic eligibility check kar leta hoon — bank ki taraf se aapko ek link bhej raha hoon, usmein apna consent de dijiye taaki main proper eligibility check kar sakoon. Main 5 minute mein wapas call karke update karunga.' },
        { type: 'say', text: 'Thank you so much for giving your valuable time. Aapka din shubh ho. Have a good day!' },
      ] },
      { part: 'PART 2 · CALLBACK', title: 'Share the eligibility result', chip: { label: 'Callback', color: 'information' }, blocks: [
        { type: 'branch', label: 'If eligible for OD', text: 'Congratulations [Customer name]! Aap [OD limit] ki [5 / 8]-year Flexi OD limit ke liye eligible hain.' },
        { type: 'branch', label: 'If not eligible for OD', text: 'Sorry Sir/Ma’am, aapka profile OD programme ke liye eligible nahi hai. Lekin aapka profile [Amount] ke 5-year Personal Loan programme ke liye eligible hai. Iske liye mujhe aapki kuch aur details chahiye.' },
      ] },
      { title: 'Obligation confirmation', blocks: [
        { type: 'questions', items: [
          'Kya aap koi HL / PL / AL ya credit card use karte hain? Agar haan, to EMI aur outstanding amount kitna hai?',
          'Pichhle 3 mahino mein kisi loan ya card ki koi EMI bounce to nahi hui?',
          'Aap apne ghar mein rehte hain ya rent par?',
        ] },
        { type: 'note', text: 'If the customer is renting, check the address proof: rent agreement with the owner, e-bill or postpaid connection, gas bill or electricity bill.' },
      ] },
      { title: 'Documents required', blocks: [
        { type: 'note', text: 'Share this list with the customer.' },
        { type: 'list', items: [
          'Salary slips for the last 3 months',
          'Bank statements for the last 3 months',
          'Aadhaar card and PAN card',
          '1 passport-size photograph',
          'Address proof: Aadhaar, voter ID, passport, utility bill or rent agreement (not a notarised agreement on stamp paper)',
        ] },
      ] },
      { title: 'Conclusion', blocks: [
        { type: 'say', text: 'Sir/Ma’am, main aapke documents aur details [Bank / NBFC name] ko hard approval ke liye forward kar raha hoon. Wahan se aapko details confirm karne ke liye call aayegi — please woh call zaroor attend kijiyega.' },
      ] },
      { title: 'Call closing', blocks: [
        { type: 'say', text: 'Sir, mera naam [Your name] hai aur mera contact number [Your number] hai. Koi bhi jaankari chahiye ho to aap mujhe kabhi bhi call kar sakte hain. Umeed hai aapka yeh number WhatsApp par available hoga aage ki jaankari ke liye.' },
        { type: 'say', text: 'Aapke keemti samay ke liye dhanyawad. Aapka din shubh rahe.' },
      ] },
    ],
  },

  ace: {
    label: 'ACE script',
    meta: 'RupeeQ ACE database · Overdraft · 15 steps',
    languages: { en: 'English', hi: 'Hindi' },
    sidebar: ACE_SIDEBAR,
    steps: {
      en: [
        { title: 'Call opening & RPC check', blocks: [
          { type: 'note', text: 'Before dialling, check the customer’s credit score, location, and running PL, credit card and HL outstanding in the ACE database.' },
          { type: 'say', text: 'Good morning / afternoon / evening, this is [Your name] calling from RupeeQ.com, and this call is regarding your financial fitness report. Am I talking to [Customer name]?' },
        ] },
        { title: 'Call recording notice', chip: { label: 'Mandatory', color: 'notice' }, blocks: [
          { type: 'say', text: 'Sir/Ma’am, I would like to inform you that this call may be recorded for training and quality purposes.' },
        ] },
        { title: 'Appreciate the profile', blocks: [
          { type: 'say', text: '[Customer name], I would like to appreciate you for maintaining a good credit score, which is currently between [700–750]. I can also see that you are running multiple loans and credit cards with different banks and NBFCs, and paying your dues on time.' },
        ] },
        { title: 'Offer', blocks: [
          { type: 'say', text: 'Based on your profile, we are pleased to offer you an exclusive financial backup plan where you can avail an overdraft facility of up to ₹50 lakh without any security. It is specially designed for salaried people like you, [Customer name].' },
          { type: 'note', text: 'Check whether the customer is salaried or self-employed.' },
          { type: 'branch', label: 'If the customer is salaried', text: 'May I know your net take-home salary after all deductions?' },
        ] },
        { title: 'Reality check', blocks: [
          { type: 'note', text: 'Salary up to ₹50k: check whether the case can be processed as PL / PL BT. Salary ₹50k or more: stick to the OD pitch.' },
        ] },
        { title: 'Credit report · Loans', blocks: [
          { type: 'say', text: 'I can see in your records that you are running [1 / 2 / 3] personal loans of [Amount], with an outstanding of about [Amount]. Am I correct? If you don’t mind, may I know which bank or NBFC these loans are from, and at what ROI?' },
        ] },
        { title: 'Credit report · Credit cards', blocks: [
          { type: 'note', text: 'Do the same check for credit cards. If the outstanding is more than ₹50k, tell the customer. If they have a card but no outstanding, skip this step.' },
          { type: 'say', text: 'I can see an outstanding of [Amount] on your credit card. If you revolve on your credit card, it attracts an interest rate of 3% flat every month.' },
        ] },
        { title: 'USP · How OD saves money', blocks: [
          { type: 'say', text: 'Let me tell you: if you withdraw ₹1 lakh out of a ₹10 lakh OD limit for 30 days, you pay only ₹1,250 for those 30 days, and ₹625 for 15 days. That’s 1.20% on a monthly reducing basis, or 0.04% on a daily reducing basis.' },
          { type: 'say', text: 'You can also make as many part payments as you want, unlike a personal loan where part payments aren’t allowed. Interest is charged on a daily reducing basis, so if you use the funds for 5 days, you pay for only 5 days.' },
          { type: 'say', text: 'You can use these funds for any personal or medical need, like hospitalisation, your kids’ higher studies, a marriage or an international holiday. As your salary is [Salary] a month, you can get up to [OD limit] (net salary × 22) as an OD limit under this financial backup plan.' },
        ] },
        { title: 'Charges', blocks: [
          { type: 'say', text: 'Let me also tell you that a small processing fee of 1.5% to 3% is charged on the approved loan amount. It can vary by bank or NBFC.' },
        ] },
        { title: 'Profile check', blocks: [
          { type: 'say', text: 'To move further and check your exact eligibility under this scheme:' },
          { type: 'questions', items: [
            'Where are you working? (company full name)',
            'What is your designation?',
            'May I know your complete name as per your PAN card?',
            'May I know your date of birth?',
          ] },
        ] },
        { title: 'Eligibility check', blocks: [
          { type: 'say', text: 'Thanks for providing all the information. To check your eligibility, I’ll check your credit score and monthly obligations. I’m sending you a link — please give your consent there so I can come back with your exact eligibility.' },
        ] },
        { title: 'Obligation confirmation', blocks: [
          { type: 'questions', items: [
            'Are you using any PL / HL / AL or credit card? If yes, what is the EMI and the outstanding amount?',
            'I hope there are no EMI bounces on any loan or credit card in the last 3 months?',
            'Are you staying in your own house or a rented house?',
          ] },
          { type: 'note', text: 'If the customer is renting, check the address proof: rent agreement with the owner, e-bill or postpaid connection, gas bill or electricity bill.' },
        ] },
        { title: 'Documents required', blocks: [
          { type: 'note', text: 'Share this list with the customer.' },
          { type: 'list', items: [
            'Salary slips for the last 3 months',
            'Bank statements for the last 3 months',
            'Aadhaar card and PAN card',
            '1 passport-size photograph',
            'Address proof: Aadhaar, voter ID, passport, utility bill or rent agreement (not a notarised agreement on stamp paper)',
          ] },
        ] },
        { title: 'Conclusion', blocks: [
          { type: 'say', text: 'Sir/Ma’am, I’m forwarding all your documents and details to [Bank / NBFC name] to get a hard approval on the system. They might call you back to verify your details — I request you to please cooperate.' },
        ] },
        { title: 'Call closing', blocks: [
          { type: 'say', text: 'My name is [Your name] and my contact number is [Your number]. You can contact me anytime if you have any questions about this product. I hope this number is available on WhatsApp for further communication.' },
          { type: 'say', text: 'Thank you very much for your time. Have a wonderful day ahead.' },
        ] },
      ],
      hi: [
        { title: 'Call opening & RPC check', blocks: [
          { type: 'note', text: 'Call se pehle ACE database mein customer ka credit score, location, aur running PL, credit card aur HL outstanding check karein.' },
          { type: 'say', text: 'Good morning / afternoon / evening, mera naam [Your name] hai. Maine aapko RupeeQ.com se call kiya hai, yeh call aapki financial fitness report ke baare mein hai. Kya meri baat [Customer name] se ho rahi hai?' },
        ] },
        { title: 'Call recording notice', chip: { label: 'Mandatory', color: 'notice' }, blocks: [
          { type: 'say', text: 'Sir/Madam, main aapko batana chahunga ki yeh call quality aur training purpose ke liye record ki ja rahi hai.' },
        ] },
        { title: 'Appreciate the profile', blocks: [
          { type: 'say', text: '[Customer name], main aapko appreciate karna chahunga kyunki aapne apna credit score achha maintain kiya hua hai, jo [700–750] ki range mein hai. Jaisa main dekh pa raha hoon, aap multiple banks aur NBFCs se loans aur credit cards bhi chala rahe hain, jinki payment aap time par kar rahe hain.' },
        ] },
        { title: 'Offer', blocks: [
          { type: 'say', text: 'Sir, mujhe batate hue khushi ho rahi hai ki aapke profile ke basis par aapko ek exclusive financial backup plan offer kiya ja raha hai, jismein aap ₹50 lakh tak ki overdraft facility bina kisi security ke le sakte hain. Yeh facility specially aap jaise salaried logon ke liye hai, [Customer name].' },
          { type: 'note', text: 'Check karein ki customer salaried hai ya self-employed.' },
          { type: 'branch', label: 'Agar customer salaried hai', text: 'Sir, kya main aapki net take-home salary jaan sakta hoon, saare deductions ke baad?' },
        ] },
        { title: 'Reality check', blocks: [
          { type: 'note', text: 'Salary ₹50k se kam: check karein ki case PL / PL BT ke liye eligible hai ya nahi. Salary ₹50k ya usse zyada: OD ke saath continue karein.' },
        ] },
        { title: 'Credit report · Loans', blocks: [
          { type: 'say', text: 'Sir/Ma’am, jaisa main aapke records mein dekh pa raha hoon, aap abhi [1 / 2 / 3] personal loans chala rahe hain, jinka outstanding [Amount] hai. Sahi hai sir? Kya main pooch sakta hoon ki aapne yeh loan kis bank / NBFC se liye hain aur ROI kya hai?' },
        ] },
        { title: 'Credit report · Credit cards', blocks: [
          { type: 'note', text: 'Credit cards bhi isi tarah check karein. Agar card ka outstanding ₹50k se zyada hai, to customer ko batayein. Agar card hai par koi outstanding nahi, to yeh point discuss na karein.' },
          { type: 'say', text: 'Jaisa main dekh pa raha hoon, aapke card par [Amount] ka outstanding hai. Agar aap apna credit card revolve karte hain, to uspar aapko 3% flat monthly interest charge hota hai.' },
        ] },
        { title: 'USP · How OD saves money', blocks: [
          { type: 'say', text: 'Sir, is plan mein aapko koi EMI nahi deni padegi. Agar aap apni sanctioned OD limit mein se ₹1 lakh 30 din ke liye use karte hain, to aapko sirf ₹1,250 interest dena hoga, aur 15 din ke liye sirf ₹625 — jo 1.20% monthly reducing ya 0.04% daily reducing basis par calculate hota hai.' },
          { type: 'say', text: 'Iske alawa aap kitni bhi baar part payment kar sakte hain, jo personal loan mein available nahi hai. Interest daily reducing basis par lagta hai — agar aap 5 din use karenge, to sirf 5 din ka interest lagega.' },
          { type: 'say', text: 'Itna hi nahi, yeh paisa aap hospitalisation, bachchon ki higher studies, shaadi ya international holidays jaisi zarooraton ke liye bhi use kar sakte hain. Jaisa aapne bataya, aapki salary [Salary] monthly hai, to aap net salary ka 22 guna yaani [OD limit] tak ki OD limit le sakte hain.' },
        ] },
        { title: 'Charges', blocks: [
          { type: 'say', text: 'Iske alawa aapke approved loan amount par ek chhoti si processing fee lagti hai, around 1.5% se 3%, jo bank / NBFC ke hisaab se vary kar sakti hai.' },
        ] },
        { title: 'Profile check', blocks: [
          { type: 'say', text: 'Sir/Ma’am, aapka process aage badhane aur eligibility check karne ke liye:' },
          { type: 'questions', items: [
            'Aap kahan kaam karte hain? (company ka full name)',
            'Company mein aapka designation kya hai?',
            'PAN card ke hisaab se aapka pura naam kya hai?',
            'Aapki date of birth kya hai?',
          ] },
        ] },
        { title: 'Eligibility check', blocks: [
          { type: 'say', text: 'Apni jaankari dene ke liye dhanyawad. Main aapki eligibility check karne ke liye aapka credit score aur obligations check karne ja raha hoon. Uske liye main aapko ek link bhej raha hoon — uspar apna consent de dijiye taaki main aapko proper eligibility bata sakoon.' },
        ] },
        { title: 'Obligation confirmation', blocks: [
          { type: 'questions', items: [
            'Kya aap koi HL / PL / AL ya credit card use karte hain? Agar haan, to EMI aur outstanding amount kitna hai?',
            'Umeed hai ki pichhle 3 mahino mein kisi loan ya card ki EMI bounce nahi hui?',
            'Aap apne ghar mein rehte hain ya rent par?',
          ] },
          { type: 'note', text: 'Agar customer rent par hai, to address proof check karein: owner ke saath rent agreement, postpaid connection, gas bill ya electricity bill.' },
        ] },
        { title: 'Documents required', blocks: [
          { type: 'note', text: 'Customer ke saath documents ki list share karein.' },
          { type: 'list', items: [
            'Pichhle 3 mahine ki salary slips',
            'Pichhle 3 mahine ke bank statements',
            'Aadhaar card aur PAN card',
            '1 passport-size photograph',
            'Address proof: Aadhaar, voter ID, passport, utility bill ya rent agreement (stamp paper par notarised agreement nahi)',
          ] },
        ] },
        { title: 'Conclusion', blocks: [
          { type: 'say', text: 'Sir/Ma’am, main aapke documents aur details [Bank / NBFC name] ko hard approval ke liye forward kar raha hoon. Wahan se aapko details confirm karne ke liye call aayegi — please woh call zaroor attend kijiyega.' },
        ] },
        { title: 'Call closing', blocks: [
          { type: 'say', text: 'Sir, mera naam [Your name] hai aur contact number [Your number] hai. Koi bhi jaankari chahiye ho to aap is number par kabhi bhi call kar sakte hain. Umeed hai aapka yeh number WhatsApp par available hoga aage ki jaankari ke liye.' },
          { type: 'say', text: 'Apna keemti samay dene ke liye dhanyawad. Aapka din shubh rahe.' },
        ] },
      ],
    },
  },
};

export const SCRIPT_ORDER = ['flexi-od', 'ace'];
