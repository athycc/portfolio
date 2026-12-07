export type Project = { id:string; title:string; category:string; label:string; role:string; year:string; summary:string; tech:string[]; url?:string; details:string[]; note:string; image?:string; imageAlt?:string; safeImage?:string; mediaTodo?:string; brandImage?:boolean; imageWidth?:number; imageHeight?:number; video?:string; art?:string; status:string; archive?:string; resource?:string; resourceLabel?:string; media?:string; filters:string[]; priority:number; featured:boolean; stackSource?:string; featuredLabel?:string; featuredSummary?:string; caseStudy:{goal:string;role:string;risks:string;approach?:string[];result?:string}; };
export type Experience = {role:string;org:string;period:string;summary:string;bullets:string[]};
export type Portfolio = {projects:Project[];experience:Experience[];volunteering:string[][];scholarships:string[][];skills:string[][];certifications:string[][];awards:string[][];resume:{pdfPath:string|null;backupUrl:string}};

export const portfolio: Portfolio ={
  "projects": [
    {
      "id": "south",
      "category": "web",
      "label": "Website development & QA",
      "title": "AWS Student Community Day South Summit",
      "year": "October 7, 2026",
      "art": "south",
      "status": "Website development",
      "summary": "Built an interactive event website with React, TypeScript, Vite, and Tailwind CSS, with Playwright checks across 3 viewport sizes and axe-core accessibility checks.",
      "tech": [
        "React",
        "TypeScript",
        "Vite",
        "Tailwind CSS",
        "Playwright",
        "axe-core"
      ],
      "url": "https://aws.scd-south.cloud/",
      "details": [
        "Developed reusable components and centralized typed event content for desktop, tablet, and mobile layouts.",
        "Implemented the animated entrance, scroll-driven interactions, themes, speaker and sponsor showcases, venue details, FAQs, and external Luma registration and SYNC links.",
        "Implemented Playwright/Chromium checks at 375, 768, and 1440 pixels for registration links, theme persistence, overflow, image loading, and runtime errors.",
        "Integrated axe-core scans, keyboard focus checks, reduced-motion checks, TypeScript validation, and Node tests."
      ],
      "note": "QA scope: automated Chromium viewport checks. This does not imply physical-device certification or complete accessibility compliance.",
      "image": "/projects/scd-south-highlights.webp",
      "imageAlt": "Attendees at AWS Student Community Day South Summit 2026",
      "imageWidth": 1600,
      "imageHeight": 900,
      "brandImage": false,
      "filters": [
        "events",
        "web"
      ],
      "priority": 1,
      "featured": true,
      "caseStudy": {
        "goal": "Build and test an event website that helps attendees find speaker, venue, and registration information.",
        "role": "Website development & QA",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Website developer & QA tester",
      "safeImage": "/projects/scd-south-highlights.webp"
    },
    {
      "id": "mega",
      "category": "web",
      "label": "Website quality assurance",
      "title": "SCD Mega Manila",
      "year": "September 11, 2026",
      "art": "mega",
      "status": "QA contribution",
      "summary": "Used Playwright for website QA and tested responsiveness, performance, navigation, and content across 4 Android devices with 2–8 GB RAM and Android 10–14.",
      "tech": [
        "Playwright",
        "Real-device QA",
        "Content validation",
        "Bug reporting"
      ],
      "url": "https://www.aws-scd.cloud/",
      "details": [
        "Used Playwright for automated browser QA alongside real-device checks.",
        "Checked four Android configurations: 2 GB / Android 10, 3 GB / Android 11, 8 GB / Android 13, and 4 GB / Android 14.",
        "Identified lag on lower-memory devices and interaction issues during rapid swiping.",
        "Reviewed layout readability, spacing, navigation, registration links, maps, speaker information, and schedule consistency."
      ],
      "note": "Combined Playwright browser QA with the physical-device checks described above.",
      "image": "/projects/scd-mega-highlights.webp",
      "imageAlt": "AWS Student Community Day Mega Manila 2026 attendees posing for the event group photo",
      "imageWidth": 1600,
      "imageHeight": 900,
      "brandImage": false,
      "filters": [
        "events",
        "web"
      ],
      "priority": 0,
      "featured": true,
      "caseStudy": {
        "goal": "Coordinate SCD Mega Manila delivery and validate the event website’s usability, content, and performance across devices.",
        "role": "Event Head, SCD Mega Manila; QA contribution to the event website.",
        "risks": "[FILL IN: risks encountered and how you addressed them]",
        "approach": [
          "Oversaw speaker coordination, volunteer assignments, registration, logistics, and post-event reporting.",
          "Used Playwright for automated browser QA alongside real-device checks.",
          "Checked four Android configurations: 2 GB / Android 10, 3 GB / Android 11, 8 GB / Android 13, and 4 GB / Android 14.",
          "Identified lag on lower-memory devices and interaction issues during rapid swiping.",
          "Reviewed layout readability, spacing, navigation, registration links, maps, speaker information, and schedule consistency."
        ],
        "result": "Event Head for SCD Mega Manila 2026: 390 attendees, 52 volunteers coordinated, and 5 sponsors. Used Playwright for website QA and tested responsiveness, performance, navigation, and content across 4 Android devices with 2–8 GB RAM and Android 10–14."
      },
      "featuredLabel": "Event leadership & website QA",
      "featuredSummary": "Led SCD Mega Manila for 390 attendees, coordinating 52 volunteers and 5 sponsors.",
      "role": "Event Head & website QA tester",
      "safeImage": "/projects/scd-mega-highlights.webp",
      "resource": "https://builder.aws.com/content/3JdBMZVAgxteOstpyWiEaevAtxo/building-the-community-we-wanted-to-see-the-story-of-aws-student-community-day-mega-manila-2026",
      "resourceLabel": "Read my AWS Builder article"
    },
    {
      "id": "sync",
      "category": "web",
      "label": "Functional & usability QA",
      "title": "SYNC Event Platform",
      "year": "September 11, 2026",
      "art": "sync",
      "status": "QA contribution",
      "summary": "Performed functional and usability QA with Playwright for a platform serving 400+ users, reviewing navigation, schedule access, and mobile interactions.",
      "tech": [
        "Playwright",
        "Functional QA",
        "Mobile usability",
        "User journeys"
      ],
      "url": "https://sync.aws-scd.cloud/",
      "details": [
        "Used Playwright to review attendee-facing navigation, schedule access, page transitions, and mobile usability.",
        "Compared loading and interaction behavior with the SCD Mega Manila website to identify responsiveness and performance differences."
      ],
      "note": "My contribution was quality assurance, rather than development of the platform.",
      "image": "/projects/sync.png",
      "imageAlt": "Current SYNC event platform branding",
      "brandImage": true,
      "filters": [
        "events",
        "web"
      ],
      "priority": 2,
      "featured": true,
      "caseStudy": {
        "goal": "Validate attendee navigation, schedule access, page transitions, and mobile usability on the SYNC event platform.",
        "role": "Functional & usability QA",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Functional & usability QA tester",
      "safeImage": "/projects/sync.png"
    },
    {
      "id": "email",
      "category": "automation",
      "label": "Python automation · AWS Alpha",
      "title": "Community Email Automation",
      "year": "June 23, 2025",
      "art": "email",
      "status": "Repository project",
      "summary": "Developed a Python email sender with 5 reusable HTML templates for applicant decisions, partnerships, sponsorships, and speaker communications.",
      "tech": [
        "Python",
        "HTML email",
        "Reusable templates"
      ],
      "url": "https://github.com/athycc/aws-email-automation",
      "details": [
        "Created template-based communication for applicant acceptance, applicant rejection, partnerships, sponsorships, and speakers.",
        "Integrated reusable layouts and image support so organization communications share a consistent presentation."
      ],
      "note": "The repository is available for review. No delivery-volume or time-saving figures are asserted.",
      "image": "/projects/archive/email.webp",
      "imageAlt": "AWS email automation repository README showing Python and HTML template support",
      "brandImage": true,
      "imageWidth": 1000,
      "imageHeight": 208,
      "filters": [
        "automation"
      ],
      "priority": 3,
      "featured": false,
      "caseStudy": {
        "goal": "Support consistent AWS Alpha communications through a Python email sender with reusable HTML templates.",
        "role": "Python automation · AWS Alpha",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Python automation developer",
      "safeImage": "/projects/archive/email.webp"
    },
    {
      "id": "backlog",
      "category": "data",
      "label": "Data analytics · Eskwelabs",
      "title": "Product Backlog Dashboard",
      "year": "2026",
      "image": "/projects/archive/backlog.webp",
      "status": "Internship output",
      "summary": "Built a Power BI dashboard tracking 170 backlog items across 9 initiatives and 40 epics, with reporting across 36 stories and 427.33 story points.",
      "tech": [
        "Power BI",
        "KPI tracking",
        "Backlog analysis"
      ],
      "details": [
        "Organized backlog status, urgency, priority, and sprint progress for stakeholder reporting.",
        "Built views covering 170 items, 9 initiatives, 40 epics, and 36 stories totaling 427.33 story points."
      ],
      "note": "Dashboard metrics describe the dataset and reporting scope, rather than a measured productivity improvement.",
      "archive": "https://drive.google.com/drive/folders/122VPxokv9yFkh3wk8OUBiZoyVhNaEWN4",
      "imageAlt": "Power BI Product Backlog Dashboard with 170 total items",
      "brandImage": true,
      "imageWidth": 1000,
      "imageHeight": 579,
      "resource": "https://drive.google.com/file/d/1Uh9bJjxc0A22boYsUxMzbzf83pK0wQaQ/view?usp=drive_link",
      "resourceLabel": "Open dashboard PDF",
      "filters": [
        "data"
      ],
      "priority": 4,
      "featured": false,
      "caseStudy": {
        "goal": "Make backlog status, urgency, priority, and sprint progress clear for stakeholder reporting.",
        "role": "Data analytics · Eskwelabs",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Data analyst · Power BI dashboard development",
      "safeImage": "/projects/archive/backlog.webp"
    },
    {
      "id": "capycademy",
      "category": "automation",
      "label": "Team lead · APPCON 2024",
      "title": "Capycademy",
      "year": "75 / 178 teams",
      "art": "academy",
      "status": "Competition application",
      "summary": "Led development of a skills gap application, qualifying 75th among 178 teams in APPCON 2024.",
      "tech": [
        "React",
        "FastAPI",
        "Supabase",
        "AI services",
        "shadcn/ui",
        "Tailwind CSS",
        "Zustand",
        "TanStack Query",
        "Axios",
        "Python",
        "OpenAI API",
        "DeepSeek",
        "Gemini"
      ],
      "details": [
        "Led the team developing an application addressing skills gaps.",
        "Worked with React, ShadCN, Tailwind CSS, Zustand, TanStack Query, Axios, Python, FastAPI, Supabase, and AI services."
      ],
      "note": "APPCON 2024: qualified 75th among 178 teams. Original interface images and presentation are available in the project folder.",
      "archive": "https://drive.google.com/drive/folders/10Turmdj5dJxymT1nazKWnjTAuPLTrBmg",
      "image": "/projects/archive/capy.webp",
      "imageAlt": "Capycademy learning interface with a course path and learning progress",
      "brandImage": true,
      "imageWidth": 1000,
      "imageHeight": 530,
      "resource": "https://drive.google.com/file/d/1PRYsDeffIIBvqUPual322HVbgf4calIz/view?usp=drive_link",
      "resourceLabel": "Watch project demo",
      "filters": [
        "automation"
      ],
      "priority": 6,
      "featured": false,
      "caseStudy": {
        "goal": "Develop an application that addresses skills gaps and supports learning.",
        "role": "Team lead · APPCON 2024",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Team lead & application developer",
      "safeImage": "/projects/archive/capy.webp",
      "stackSource": "https://www.linkedin.com/in/catherine-notado-679a29246/"
    },
    {
      "id": "robotics",
      "category": "exploration",
      "label": "Robotics competition · TIP",
      "title": "Autonomous Sumobot",
      "year": "Champion · 2023",
      "art": "robot",
      "status": "Competition build",
      "summary": "Built a championship-winning Arduino sumobot with motor control, edge detection, and opponent tracking.",
      "tech": [
        "Arduino Uno",
        "IR sensors",
        "L298N",
        "Motor control",
        "Arduino IDE"
      ],
      "details": [
        "Built and programmed an autonomous sumobot using Arduino Uno, DC motors, an L298N driver, IR sensors, and a lightweight chassis.",
        "Tested and iterated to improve speed, responsiveness, and stability during matches."
      ],
      "note": "Champion, Technological Institute of the Philippines Robotics Competition, May 6, 2023.",
      "archive": "https://drive.google.com/drive/folders/1S564VR7LJtovR2mT28XPlipMC3YsSBXH",
      "image": "/projects/archive/robotics.webp",
      "imageAlt": "Catherine and her robotics team with their competition build",
      "brandImage": true,
      "imageWidth": 1000,
      "imageHeight": 638,
      "filters": [
        "exploration"
      ],
      "priority": 11,
      "featured": false,
      "caseStudy": {
        "goal": "Build an autonomous Arduino sumobot with motor control, edge detection, and opponent tracking.",
        "role": "Robotics competition · TIP",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Robotics developer",
      "safeImage": "/projects/archive/robotics.webp",
      "stackSource": "https://www.linkedin.com/in/catherine-notado-679a29246/"
    },
    {
      "id": "looker",
      "category": "data",
      "label": "Financial analytics · Eskwelabs",
      "title": "Financial Dashboard",
      "year": "2026",
      "image": "/projects/archive/financial.webp",
      "status": "Internship output",
      "summary": "Developed financial reporting covering 92 programs, $39.1M in revenue, 19,025 students, and a 42.7% gross margin.",
      "tech": [
        "Power BI",
        "P&L analysis",
        "Cost analysis"
      ],
      "video": "/videos/financial-looker.mp4",
      "details": [
        "Created financial, P&L, and cost analysis dashboards for stakeholder reporting and business decisions.",
        "Analyzed a dataset spanning 92 programs, $39.1M revenue, 19,025 students, and a 42.7% gross margin."
      ],
      "note": "Figures describe the analyzed dataset; they do not represent revenue generated by my work.",
      "archive": "https://drive.google.com/drive/folders/122VPxokv9yFkh3wk8OUBiZoyVhNaEWN4",
      "imageAlt": "Financial Dashboard demo showing revenue, costs, gross margin and a P&L summary",
      "brandImage": true,
      "resource": "https://drive.google.com/file/d/188QVEm6pZugXMkiR1mU7qrMpp5vDL9Sf/view?usp=drive_link",
      "resourceLabel": "Watch dashboard demo",
      "filters": [
        "data"
      ],
      "priority": 5,
      "featured": false,
      "caseStudy": {
        "goal": "Make program revenue, costs, profit and loss, and gross margin clear through financial dashboards for stakeholder decisions.",
        "role": "Financial analytics · Eskwelabs",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Data analyst · Power BI dashboard development",
      "safeImage": "/projects/archive/financial.webp",
      "imageWidth": 1200,
      "imageHeight": 555
    },
    {
      "id": "credivest",
      "category": "exploration",
      "label": "Lead programmer · Home Credit Hackada",
      "title": "Credivest · Home Credit Hackada",
      "year": "3rd Runner-Up · 2024",
      "art": "credivest",
      "status": "Concept prototype",
      "summary": "Led development of a customer engagement platform with a loyalty system for Home Credit Philippines, earning 3rd Runner-Up.",
      "tech": [
        "React",
        "TypeScript",
        "JavaScript",
        "Tailwind CSS",
        "Figma",
        "HTML",
        "CSS"
      ],
      "details": [
        "Served as lead programmer for the customer engagement and loyalty platform.",
        "Presented the prototype at KadaKareer’s Home Credit Hackada Competition on November 18, 2024."
      ],
      "note": "Competition prototype; original interface screenshots are available in the project folder.",
      "archive": "https://drive.google.com/drive/folders/1ozoGQhvZdlvmvb0Atjy6ZMTUtgxEi5h1",
      "image": "/projects/archive/credivest.webp",
      "imageAlt": "Credivest customer engagement interface in the Home Credit application",
      "brandImage": true,
      "imageWidth": 549,
      "imageHeight": 1000,
      "filters": [
        "exploration"
      ],
      "priority": 8,
      "featured": false,
      "caseStudy": {
        "goal": "Prototype a customer engagement and loyalty platform for Home Credit Philippines.",
        "role": "Lead programmer · Home Credit Hackada",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Lead programmer",
      "safeImage": "/projects/archive/credivest.webp",
      "stackSource": "https://www.linkedin.com/in/catherine-notado-679a29246/"
    },
    {
      "id": "poro",
      "title": "Poro · Time Management",
      "category": "web",
      "label": "Time management web application",
      "year": "Project archive",
      "status": "Archived project",
      "summary": "A time management web application presenting a monthly calendar, tasks, and an activity overview.",
      "archive": "https://drive.google.com/drive/folders/157KtG4CGbU0aJH4nN7eNxeYS-HxjJgRr",
      "image": "/projects/archive/poro.webp",
      "imageAlt": "Poro · Time Management original project image",
      "brandImage": true,
      "tech": [
        "Calendar UI",
        "Task organization",
        "React",
        "Tailwind CSS",
        "JavaScript",
        "Firebase",
        "FullCalendar API"
      ],
      "details": [
        "Developed a time management web application; the original screenshot shows the calendar and task overview."
      ],
      "note": "View the original project materials in its dedicated Google Drive folder.",
      "imageWidth": 798,
      "imageHeight": 396,
      "filters": [
        "web"
      ],
      "priority": 7,
      "featured": false,
      "caseStudy": {
        "goal": "Help users organize their time with a monthly calendar, tasks, and an activity overview.",
        "role": "Time management web application",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Web developer",
      "safeImage": "/projects/archive/poro.webp",
      "stackSource": "https://www.linkedin.com/in/catherine-notado-679a29246/"
    },
    {
      "id": "gabay",
      "title": "Gabay",
      "category": "exploration",
      "label": "Mobile interface prototype",
      "year": "Project archive",
      "status": "Archived project",
      "summary": "A mobile interface concept presenting conversations, charts, and a dashboard overview.",
      "archive": "https://drive.google.com/drive/folders/1MTaMhuUPGgy8sYWmtd18Tfati9xcz0VQ",
      "image": "/projects/archive/gabay.webp",
      "imageAlt": "Gabay original project image",
      "brandImage": true,
      "tech": [
        "Mobile UI",
        "Dashboard design",
        "React",
        "Python",
        "MongoDB"
      ],
      "details": [
        "Created a mobile interface concept; original project materials show conversation, dashboard, and chart views."
      ],
      "note": "View the original project materials in its dedicated Google Drive folder.",
      "imageWidth": 633,
      "imageHeight": 925,
      "filters": [
        "exploration"
      ],
      "priority": 9,
      "featured": false,
      "caseStudy": {
        "goal": "Explore a mobile interface that brings conversations, charts, and a dashboard into one experience.",
        "role": "Mobile interface prototype",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "UI prototype designer",
      "safeImage": "/projects/archive/gabay.webp",
      "stackSource": "https://www.linkedin.com/in/catherine-notado-679a29246/"
    },
    {
      "id": "skillgap",
      "title": "Skills Gap Assessment Research",
      "category": "exploration",
      "label": "Research & prototype · Tech Careerscape",
      "year": "3rd Runner-Up · 2023",
      "status": "Archived project",
      "summary": "Researched skills gaps in Philippine companies and proposed an assessment platform, earning 3rd Runner-Up.",
      "archive": "https://drive.google.com/drive/folders/1d0lsU1-cBcNqNIWLcn2RafRWIE6Thl15",
      "image": "/projects/archive/skillgap.webp",
      "imageAlt": "Skills Gap Assessment Research original project image",
      "brandImage": true,
      "tech": [
        "Research",
        "Skills assessment",
        "Prototyping"
      ],
      "details": [
        "Researched workplace skills gaps and proposed an assessment website with course recommendations and progress tracking.",
        "Presented the research and prototype at PUP Programmers Guild Tech Careerscape on September 16, 2023."
      ],
      "note": "View the original project materials in its dedicated Google Drive folder.",
      "imageWidth": 1000,
      "imageHeight": 563,
      "filters": [
        "exploration"
      ],
      "priority": 10,
      "featured": false,
      "caseStudy": {
        "goal": "Investigate workplace skills gaps and propose an assessment website with course recommendations and progress tracking.",
        "role": "Research & prototype · Tech Careerscape",
        "risks": "[FILL IN: risks encountered and how you addressed them]"
      },
      "role": "Research & prototyping",
      "safeImage": "/projects/archive/skillgap.webp"
    },
    {
      "id": "community",
      "title": "AWS Student Builder Group Alpha · Community Platform",
      "category": "web",
      "label": "Community platform development & QA",
      "role": "Developer & QA contributor",
      "year": "October 2026–Present",
      "summary": "Develop and maintain a unified community platform supporting recruitment, cloud education, event management, learning dashboards, and student engagement.",
      "tech": [
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "Node.js",
        "Supabase",
        "PostgreSQL",
        "Google OAuth",
        "Playwright",
        "GitHub Actions",
        "Vercel"
      ],
      "url": "https://www.awsc-alpha.cloud/",
      "details": [
        "Contribute to responsive development, platform deployment, and quality assurance."
      ],
      "note": "Ongoing project. Public homepage screenshot captured from the live community platform.",
      "filters": [
        "web"
      ],
      "priority": 0,
      "featured": true,
      "safeImage": "/desk/projects/aws-alpha.webp",
      "imageAlt": "AWS Student Builder Group Alpha community website with its Day One opening",
      "imageWidth": 1274,
      "imageHeight": 717,
      "caseStudy": {
        "goal": "Bring recruitment, cloud learning, events and student engagement into a unified community platform.",
        "role": "Developer & QA contributor",
        "risks": "TODO: project risks and fixes"
      },
      "status": "Ongoing project"
    },
    {
      "id": "internhub",
      "title": "InternHub",
      "category": "web",
      "label": "Technical internship learning management system",
      "role": "Full-stack developer",
      "year": "September 2026–Present",
      "summary": "Developed a full-stack learning management platform supporting technical internships, authentication, role-based access, administrative workflows, and account management.",
      "tech": [
        "Next.js",
        "TypeScript",
        "NestJS",
        "Node.js",
        "Supabase",
        "PostgreSQL",
        "Vercel",
        "Render",
        "GitHub Actions"
      ],
      "url": "https://internhub-portal.vercel.app/",
      "resource": "https://github.com/athycc/internhub-frontend",
      "resourceLabel": "View repository",
      "details": [
        "Developed authentication, role-based access, administrative workflows, and account management."
      ],
      "note": "Ongoing project. Dashboard image supplied by Catherine.",
      "filters": [
        "web"
      ],
      "priority": 1,
      "featured": true,
      "safeImage": "/desk/projects/internhub.webp",
      "imageAlt": "InternHub supervisor dashboard with assignment and report review panels",
      "imageWidth": 1365,
      "imageHeight": 584,
      "caseStudy": {
        "goal": "Support technical internship learning and administration with a full-stack learning management platform.",
        "role": "Full-stack developer",
        "risks": "TODO: project risks and fixes"
      },
      "status": "Ongoing project"
    }
  ],
  "experience": [
    {
      "role": "Marketing Intern",
      "org": "Exist Software Labs Inc.",
      "period": "Hybrid · August 2026–Present",
      "summary": "Create healthcare marketing content, research industry events, and develop requirements and workflows for AI agent automation.",
      "bullets": [
        "Prepare healthcare content for a 12-image LinkedIn campaign, translating hospital information system concepts into accessible messaging.",
        "Research events across 6 sectors in the Philippines and ASEAN: healthcare, banking, retail, energy, AI, and API management.",
        "Develop requirements and workflows using AI agent automation for the marketing department."
      ]
    },
    {
      "role": "Marketing Intern",
      "org": "Edukasyon.ph",
      "period": "Hybrid · March–June 2026",
      "summary": "Automated outreach with Apps Script and built a social media KPI dashboard tracking a 280K quarterly target.",
      "bullets": [
        "Automated email workflows using Google Apps Script, Gmail, and Google Sheets.",
        "Built a social media KPI dashboard to monitor campaign performance against a 280K quarterly target.",
        "Researched EDCOM, financial literacy, LGBTQ+ inclusion, marketing strategies, and AWS re/Start.",
        "Managed community engagement, social monitoring, and content execution."
      ]
    },
    {
      "role": "Data Analyst Intern",
      "org": "Eskwelabs",
      "period": "Hybrid · February–May 2026",
      "summary": "Built backlog reporting across 170 items and financial dashboards covering 92 programs and $39.1M in analyzed revenue.",
      "bullets": [
        "Built a Power BI Product Backlog Dashboard across 170 items, 9 initiatives, and 40 epics.",
        "Reported backlog urgency and sprint progress across 36 stories totaling 427.33 story points.",
        "Developed a Financial Dashboard analyzing 92 programs, $39.1M revenue, 19,025 students, and a 42.7% gross margin.",
        "Created P&L and cost analysis dashboards for stakeholder reporting."
      ]
    },
    {
      "role": "Research Intern",
      "org": "Heartful Hospitality",
      "period": "Remote · June–October 2025",
      "summary": "Reviewed Alzheimer’s care interventions and developed evidence-based recommendations for senior wellness.",
      "bullets": [
        "Conducted a systematic literature review using PubMed, Google Scholar, and WHO sources.",
        "Authored a research paper comparing community, technology-based, and hybrid dementia care models.",
        "Produced recommendations supporting senior wellness initiatives."
      ]
    },
    {
      "role": "IT Support & Data Management",
      "org": "Philippine National Police (QCPD)",
      "period": "Onsite · January–May 2022",
      "summary": "Developed a QCPD sector website and managed digital documentation workflows supporting departmental operations.",
      "bullets": [
        "Developed and deployed a QCPD sector website.",
        "Managed digital documentation workflows for departmental operations."
      ]
    }
  ],
  "volunteering": [
    [
      "Speaker Coordinator · DEVCON Manila",
      "Hybrid · April 2025–March 2026",
      "Managed technical presentations and handled speaker communications",
      "Organized event schedule and facilitated seamless programming"
    ],
    [
      "Host · CaffeineAI",
      "Onsite · October 2025",
      "Interviewed guests, mentors, participants, and volunteers in the hackathon"
    ],
    [
      "Stage Manager and Usher · UNLEASH Philippines",
      "Onsite · September 2025",
      "Coordinated stage flow, performers, and technical cues"
    ],
    [
      "Secretariat and Usher · IoT Conference of the Philippines",
      "Onsite · September 2025",
      "Managed documentation, communication, and scheduling while assisting in guiding attendees"
    ],
    [
      "Program Manager · DEVCON Manila (Game On Game Jam)",
      "Onsite · August 2025",
      "Handled the event facilities, staff, and speakers; and oversaw the timeline, resources, and activities"
    ],
    [
      "Speaker Coordinator · Arduino Day Philippines",
      "Hybrid · January–March 2025",
      "Coordinated technical presentations and managed speaker communications"
    ]
  ],
  "skills": [
    [
      "Frontend",
      "TypeScript",
      "JavaScript",
      "React.js",
      "Next.js",
      "React Native",
      "Tailwind CSS"
    ],
    [
      "Backend & databases",
      "Python",
      "FastAPI",
      "PHP",
      "Java",
      "MySQL",
      "Supabase",
      "Firebase"
    ],
    [
      "Analytics & visualization",
      "Power BI",
      "Looker Studio",
      "Data visualization",
      "KPI tracking",
      "P&L analysis",
      "Business reporting"
    ],
    [
      "Automation",
      "Google Apps Script",
      "Google Workspace",
      "Google AI Studio",
      "AI workflow design"
    ],
    [
      "Testing & security",
      "Playwright",
      "Responsive testing",
      "Network traffic analysis",
      "Vulnerability management"
    ],
    [
      "Build & collaboration",
      "Git & GitHub",
      "Docker",
      "GitHub Actions",
      "Vercel",
      "Node.js",
      "Figma",
      "Canva",
      "Trello",
      "Bash",
      "PowerShell",
      "Arduino IDE"
    ],
    [
      "Marketing & operations",
      "B2B content development",
      "Email campaigns",
      "Event coordination"
    ]
  ],
  "certifications": [
    [
      "DataCamp · Certified Data Science Associate",
      "June 2025"
    ],
    [
      "DataCamp · Certified Data Analyst Associate",
      "June 2025"
    ],
    [
      "Oracle · Oracle Fusion AI Foundation Associate",
      "March 2025"
    ],
    [
      "KodeKloud · CompTIA Security+ training",
      "May 2025"
    ],
    [
      "QCSP, DOST-ASTI & DLSU-DCT · Quantum and Blockchain Lecture and Hackathon Series",
      "March 2025"
    ],
    [
      "NVIDIA · Elevate Emerging Technologies",
      "January 2025"
    ],
    [
      "DataCamp · Introductory Python, AI, Machine Learning & Data Science courses",
      "December 2024"
    ],
    [
      "Security Blue Team · Blue Team Junior Analyst",
      "October 2024"
    ],
    [
      "OPSWAT Academy · Cybersecurity Fundamentals Associate",
      "October 2024"
    ],
    [
      "Data Analytics Philippines · MySQL Querying Fundamentals",
      "October 2024"
    ]
  ],
  "awards": [
    [
      "75 / 178",
      "APPCON 2024 · OTIS Japan Incorporation",
      "April 21, 2025 · Team lead, skills gap application."
    ],
    [
      "11th",
      "SEEN 2025 CTF · GDG PUP × CyberPH",
      "August 20, 2025 · Network analysis and digital forensics."
    ],
    [
      "116 / 199",
      "Trend University CTF · Trend Micro",
      "August 22, 2025 · Reverse engineering and OSINT."
    ],
    [
      "3rd Runner-Up",
      "Home Credit Hackada · KadaKareer",
      "November 18, 2024 · Lead programmer, customer engagement and loyalty platform. React, TypeScript, JavaScript, Tailwind CSS, Figma."
    ],
    [
      "3rd Runner-Up",
      "Tech Careerscape · PUP Programmers Guild",
      "September 16, 2023 · Skills gap research and assessment prototype."
    ],
    [
      "Champion",
      "Robotics Competition · TIP",
      "May 6, 2023 · Autonomous Arduino sumobot."
    ]
  ],
  "resume": {
    "pdfPath": "/resume/catherine-notado.pdf",
    "backupUrl": "https://drive.google.com/file/d/1tGHgGV_S_Psj7qlHdQhn-7bWlYJkNifQ/view?usp=drivesdk"
  },
  "scholarships": [
    [
      "Quezon City Youth Development Organization"
    ],
    [
      "Data Engineering Pilipinas · DataCamp Scholar",
      "December 2025"
    ],
    [
      "AWS AI & ML"
    ]
  ]
};

export const featuredIds = ['south','community','internhub','backlog','looker','email'];
export const email = 'notadocath@gmail.com';
