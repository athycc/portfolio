import { portfolio } from "./portfolio";

export const preferredPersonPhoto = {
  src: "/desk/photos/catherine-notado-aws-closing-remarks.jpg",
  width: 1080,
  height: 1080,
  caption: "Catherine Notado delivering closing remarks at AWS Student Community Day Mega Manila",
  sourceUrl:
    "https://www.facebook.com/AWSCloudClubsPhilippines/posts/closing-remarks-catherine-notado-as-we-officially-close-aws-student-community-da/883611668165649/",
} as const;

export const deskCopy = {
  identity: "Catherine Notado · Quezon City, Philippines",
  intro:
    "Hi, I’m Cath. I connect the dots between business, data, and code—turning “what if?” into what works.",
  disciplines: "Business Technology · Data Analytics · AI & Automation · Software Development",
  bio: "Leading student tech communities by day; bouldering, exploring museums, and shooting photos on weekends.",
  quote:
    "What's meant to be yours would always be yours. Manifest and let the stars align and see what happens.",
  life: "Away from the screen, I’m finding the next hold, spending an afternoon at a museum, or taking a photograph of something that catches my eye. There are community events, a little volunteering, and usually a cat somewhere in the picture.",
};

export const keyboardGroups = [
  {
    name: "Languages",
    keys: [
      ["TypeScript", "TS"],
      ["JavaScript", "JS"],
      ["Python", "Py"],
      ["SQL", "SQL"],
      ["PHP", "php"],
      ["Java", "Java"],
    ],
  },
  {
    name: "Frontend",
    keys: [
      ["React", "React"],
      ["Next.js", "Next"],
      ["React Native", "RN"],
      ["Tailwind CSS", "TW"],
      ["Vite", "Vite"],
      ["shadcn/ui", "UI"],
    ],
  },
  {
    name: "Data & cloud",
    keys: [
      ["Power BI", "PBI"],
      ["Looker Studio", "LS"],
      ["Supabase", "Supa"],
      ["PostgreSQL", "PG"],
      ["MySQL", "MySQL"],
      ["Firebase", "Fire"],
      ["Vercel", "▲"],
      ["Render", "R"],
    ],
  },
  {
    name: "AI & backend",
    keys: [
      ["Node.js", "Node"],
      ["NestJS", "Nest"],
      ["FastAPI", "Fast"],
      ["Google Apps Script", "GAS"],
      ["OpenAI API", "AI"],
      ["Google AI Studio", "Gemini"],
    ],
  },
  {
    name: "Design & tools",
    keys: [
      ["Figma", "Fig"],
      ["Canva", "Canva"],
      ["Playwright", "PW"],
      ["Git & GitHub", "Git"],
      ["GitHub Actions", "CI"],
      ["Docker", "Dock"],
      ["Trello", "Trello"],
      ["Arduino", "Uno"],
    ],
  },
] as const;

export const deskExperience = portfolio.experience.map((entry) =>
  entry.org === "Exist Software Labs Inc."
    ? { ...entry, summary: "Marketing internship at Exist Software Labs Inc.", bullets: [] }
    : entry,
);
export const deskProjects = [...portfolio.projects].sort((a, b) => a.priority - b.priority);

const aliases: Record<string, string> = {
  "React.js": "React",
  TailwindCSS: "Tailwind CSS",
  "Arduino IDE": "Arduino",
  "Arduino Uno": "Arduino",
  GitHub: "Git & GitHub",
  Git: "Git & GitHub",
  "Google Sheets": "Google Apps Script",
  Gmail: "Google Apps Script",
  "Microsoft Power BI": "Power BI",
};
export function skillMatches(skill: string, tools: readonly string[]) {
  return tools.some((tool) => (aliases[tool] || tool).toLowerCase() === skill.toLowerCase());
}

export const deskWriting = [
  {
    title:
      "Building the Community We Wanted to See: The Story of AWS Student Community Day Mega Manila 2026",
    platform: "AWS Builder Center",
    date: "September 27, 2026",
    url: "https://builder.aws.com/content/3JdBMZVAgxteOstpyWiEaevAtxo/building-the-community-we-wanted-to-see-the-story-of-aws-student-community-day-mega-manila-2026",
  },
] as const;
