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

const pastels = [
  "#D8E8F5",
  "#F5E3A1",
  "#D5E7D4",
  "#DDD5EF",
  "#EBCDD8",
  "#F0D5BF",
  "#C5E5DF",
  "#F2EFE7",
];

// Keep the original category order, names and 34 technologies as the single source of truth.
const originalKeys = keyboardGroups.flatMap((group, category) =>
  group.keys.map(([name, label]) => ({
    name,
    label,
    category: group.name,
    color: pastels[[0, 3, 2, 1, 4][category]],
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
    color: "#EBCDD8",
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
    color: "#C5E5DF",
    x: 1.65,
    z: 2.7,
    width: 5.4,
    action: "clear",
  },
];
