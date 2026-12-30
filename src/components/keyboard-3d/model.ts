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

const keyColors = ["#1D63DC", "#D9434E", "#27A858", "#EAB32A", "#7C4DFF", "#18A89E", "#F27024"];

// Keep the original category order, names and 34 technologies as the single source of truth.
const originalKeys = keyboardGroups.flatMap((group) =>
  group.keys.map(([name, label]) => ({
    name,
    label,
    category: group.name,
    icon: keyAppearance[name]?.icon,
  })),
);
export const technologyKeys: KeyDefinition[] = originalKeys.map((key, index) => {
  const slot = index + 1;
  return {
    ...key,
    color: keyColors[index % keyColors.length],
    x: -3.95 + (slot % 8) * 1.12,
    z: -2.7 + Math.floor(slot / 8) * 1.35,
    width: 1,
  };
});

export const keyboardKeys: KeyDefinition[] = [
  {
    name: "Reset selected project",
    label: "esc",
    category: "Controls",
    color: "#2A1E26",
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
    color: "#2B3036",
    x: 1.65,
    z: 2.7,
    width: 5.4,
    action: "clear",
  },
];

export function keyInk(hex: string) {
  const color = hex.toLowerCase();
  if (["#141619", "#2a1e26", "#2b3036"].includes(color)) return "#CDD2D8";
  if (["#1d63dc", "#7c4dff"].includes(color)) return "#FFFFFF";
  if (color === "#d9434e") return "#000000";
  return "#181A1D";
}
