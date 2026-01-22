export const CATEGORY_ICONS = {
  Hrana: "🍔",
  Prevoz: "🚗",
  Stan: "🏠",
  "Računi": "🧾",
  Zdravlje: "🩺",
  Zabava: "🎉",
  Kupovina: "🛍️",
  Putovanja: "✈️",
  Obrazovanje: "📚",
  Pokloni: "🎁",
  Ostalo: "✨",
};

export function catLabel(cat) {
  const c = cat || "Ostalo";
  return c;
}

export function catIcon(cat) {
  const c = catLabel(cat);
  return CATEGORY_ICONS[c] || "✨";
}
