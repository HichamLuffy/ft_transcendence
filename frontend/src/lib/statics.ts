
export const TRAVEL_STYLES = [
  {
    name: "Photography",
    color: "#a855f7",
    icon: "Camera",
  },
  {
    name: "Adventure",
    color: "#ef4444",
    icon: "Mountain",
  },
  {
    name: "City Exploration",
    color: "#f59e0b",
    icon: "Map",
  },
  {
    name: "Chill & Relax",
    color: "#06b6d4",
    icon: "Coffee",
  },
  {
    name: "History & Heritage",
    color: "#8b5cf6",
    icon: "Landmark",
  },
  {
    name: "Nature & Wildlife",
    color: "#22c55e",
    icon: "TreePine",
  },
  {
    name: "Food & Culinary",
    color: "#f97316",
    icon: "Utensils",
  },
  {
    name: "Beach Getaways",
    color: "#3b82f6",
    icon: "Umbrella",
  },
  {
    name: "Wellness & Retreat",
    color: "#ec4899",
    icon: "Flower2",
  },
];

export const TRAVEL_STYLE_MAP = TRAVEL_STYLES.reduce((acc, style) => {
  acc[style.name] ={ color: style.color, icon: style.icon }
  return acc
}, {} as Record<string, {color: string; icon: string}>)

export const COUNTRIES: string[] = [
  "Afghanistan",
  "Albania",
  "Algeria",
  "Argentina",
  "Australia",
  "Austria",
  "Belgium",
  "Brazil",
  "Canada",
  "Chile",
  "China",
  "Colombia",
  "Denmark",
  "Egypt",
  "Finland",
  "France",
  "Germany",
  "Greece",
  "India",
  "Indonesia",
  "Italy",
  "Japan",
  "Mexico",
  "Morocco",
  "Netherlands",
  "Other",
];
