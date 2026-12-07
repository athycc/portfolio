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
  "#F0AD0A",
  "#159FCF",
  "#EE7E21",
  "#31AB65",
  "#8556D2",
  "#DE5184",
  "#119C9E",
  "#DDB51B",
];
const keyColorOverrides: Record<string, string> = {
  React: "#163F64",
  "React Native": "#2B4F77",
  "Tailwind CSS": "#244A68",
  TypeScript: "#EAAF11",
  "Next.js": "#EFE2C8",
  "Power BI": "#D99B0B",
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
    color: "#D94A37",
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
    color: "#0B9498",
    x: 1.65,
    z: 2.7,
    width: 5.4,
    action: "clear",
  },
];

export function keyInk(hex: string) {
  const channels = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722 > 0.22
    ? "#102838"
    : "#fff";
}
