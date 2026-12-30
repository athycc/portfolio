export type StudySection = {
  id: string;
  number: string;
  label: string;
  title: string;
  text: string;
  side: 'left' | 'right';
  turn: number;
  size: number;
  image?: { src: string; alt: string };
};

// Motion-study copy only. Final portfolio facts remain in site/data.js until migration.
export const studySections: StudySection[] = [
  { id: 'hello', number: '00', label: 'A little beginning', title: 'Curiosity,\nput to work.', text: 'Development / Data / Automation', side: 'right', turn: -3, size: 340 },
  { id: 'introduction', number: '01', label: 'In the margins', title: 'An observant eye.\nA maker’s hands.', text: 'I’m Cath, an IT student at Rizal Technological University. I build websites, test experiences, explore data, and bring people together.', side: 'left', turn: 2, size: 200 },
  { id: 'notice', number: '02', label: '(1) Notice', title: 'Start by\npaying attention.', text: 'Observe the small things. Follow the user journey. Test what happens between the expected steps.', side: 'right', turn: -7, size: 240, image: {src:'/projects/scd-south-highlights.webp',alt:'Attendees at AWS Student Community Day South Summit 2026'} },
  { id: 'question', number: '03', label: '(2) Question', title: 'Stay with\nthe question.', text: 'Look at the evidence. Explore the patterns. Ask what a dashboard, a conversation, or a second look might reveal.', side: 'left', turn: 7, size: 210 },
  { id: 'make', number: '04', label: '(3) Make', title: 'Then, make\nsomething useful.', text: 'A website. A repeatable workflow. A place for a community to learn. Curiosity becomes something people can use.', side: 'right', turn: -2, size: 230 },
  { id: 'recent-projects', number: '05', label: 'Selected explorations', title: 'Small details.\nReal work.', text: 'An edge-of-the-page companion, leaving the work room to breathe.', side: 'right', turn: 3, size: 165, image:{src:'/projects/scd-mega-highlights.webp',alt:'AWS Student Community Day Mega Manila 2026 group photograph'} },
  { id: 'goodbye', number: '06', label: 'A note before you go', title: 'Something good\nstarts with hello.', text: 'The same supplied pose settles here. A separate waving animation needs an additional pose.', side: 'left', turn: 0, size: 220 },
];
