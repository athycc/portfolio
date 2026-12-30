// Editable page copy and biography. Project/experience records live in portfolio.ts.
export const profile = {
  name:'Cath Notado', fullName:'Catherine Notado', location:'Quezon City, Philippines',
  disciplines:'Development / Data / Automation',
  about:[
    'I’m Catherine Notado, an IT student at Rizal Technological University. I connect development, QA, data, and automation to solve practical problems.',
    'My work spans analytics and marketing internships, outreach automation, AI workflow planning, and student community leadership. I bring people together to learn, build, and put ideas into action.',
  ],
  openTo:'Quezon City, Philippines · Open to project coordination, operations, and community/program internships.',
  education:{school:'Rizal Technological University',degree:'BS Information Technology / 2023–Present',achievement:'Academic Achiever · Cumulative GWA 1.46.',scholarships:'Quezon City Youth Development Organization; Data Engineering Pilipinas DataCamp; AWS AI & ML.'},
} as const;

export const homeCopy = {
  eyebrow:'Catherine Notado · IT student & community builder',
  headline:['Curiosity,','put to work.'],
  introduction:{heading:['An observant eye.','An imaginative mind.','A maker’s hands.'],paragraphs:[
    'I’m Cath, an IT student at Rizal Technological University. I build websites, test experiences, turn data into clearer insights, and bring people together to learn.',
    'My work connects development, QA, analytics, automation, and community. Different tools. The same curiosity.',
  ]},
  principles:[
    {name:'Notice',body:'Good work starts with attention. I observe user journeys, test the small interactions, and check what happens beyond the expected path.',note:'look a little closer.',detail:'Playwright checks, responsive testing, and real user journeys.'},
    {name:'Question',body:'What’s happening beneath the surface? I explore data, research the context, and stay with a problem long enough to ask a better question.',note:'From a sumobot’s next move to a dashboard’s next question.'},
    {name:'Make',body:'Then make something useful. A website, a repeatable workflow, or a place for people to learn together. Put the thought into practice.',note:'with care, and with people.'},
  ],
  skills:['Development','Data','Automation','QA','Community','UI/UX'],
  footerHeading:['Let’s make','something matter.'],
} as const;

export const leadershipEntries = [
  {title:'AWS Student Builder Group Alpha',entries:[
    {period:'Founder & CEO / September 2025–Present',text:'Founded the AWS learning community at RTU to promote cloud education, oversee club operations, and represent the organization.'},
    {period:'AWS Student Builder Group Lead / November 2025–Present',text:'Lead cloud education initiatives and student engagement for the university chapter.'},
  ]},
  {title:'SCD Mega Manila 2026',entries:[
    {period:'Event Head / September 2026',text:'Led operations for approximately 390 attendees, coordinating 52 volunteers and 5 sponsors alongside technical speakers, partners, and workshops.'},
    {period:'SYNC / functional & usability QA',text:'Reviewed navigation, schedule access and mobile interactions for an event platform serving 400+ users.'},
  ]},
  {title:'RTU Student Council',entries:[
    {period:'Department of Archives / October 2023–August 2024',text:'Managed document distribution and archiving across departments and supported student council event planning.'},
  ]},
] as const;

export const fieldNotes = [
  {title:'Books',label:'Almond — Sohn Won-pyung',todo:'TODO: my reading note and photograph'},
  {title:'Manga & manhwa',label:'Visual stories',todo:'TODO: my own writing and photograph'},
  {title:'Kalimba',label:'Small discoveries',todo:'TODO: my recording and notes'},
  {title:'Photography',label:'Things worth noticing',todo:'TODO: my own photo collection'},
] as const;
