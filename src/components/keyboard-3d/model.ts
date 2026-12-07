import { keyboardGroups } from "@/data/desk-content";
import { keyAppearance } from "@/data/keyboard";

export type KeyDefinition = {
  name: string;
  label: string;
  category: string;
  color: string;
  icon?: string;
  x: number;
  z: number;
  width: number;
  action?: "clear";
};

const keyColors = [
  "#F2BE36",
  "#56B8DF",
  "#EE9851",
  "#76BE8E",
  "#9B7ED6",
  "#E77F9D",
  "#49AFB2",
  "#E8C857",
];
const keyColorOverrides: Record<string, string> = {
  React: "#163F64",
  "React Native": "#2B4F77",
  "Tailwind CSS": "#244A68",
  TypeScript: "#EFC449",
  "Next.js": "#EFE2C8",
  "Power BI": "#E6AD29",
  Playwright: "#E8C350",
};

// Keep the original category order, names and 34 technologies as the single source of truth.
const originalKeys = keyboardGroups.flatMap((group, category) =>
  group.keys.map(([name, label], index) => ({
    name,
    label,
    category: group.name,
    color: keyColorOverrides[name] || keyColors[(category * 2 + index) % keyColors.length],
    icon: keyAppearance[name]?.icon,
  })),
);
export const technologyKeys: KeyDefinition[] = originalKeys.map((key, index) => {
  const slot = index + 1;
  return { ...key, x: -3.95 + (slot % 8) * 1.12, z: -2.7 + Math.floor(slot / 8) * 1.35, width: 1 };
});

export const keyboardKeys: KeyDefinition[] = [
  {
    name: "Reset selected project",
    label: "esc",
    category: "Controls",
    color: "#D86557",
    x: -3.95,
    z: -2.7,
    width: 1,
    action: "clear",
  },
  ...technologyKeys,
  {
    name: "Clear project highlighting",
    label: "CONNECT THE DOTS",
    category: "Controls",
    color: "#44A8AB",
    x: 1.65,
    z: 2.7,
    width: 5.4,
    action: "clear",
  },
];
