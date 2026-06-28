import type { Habit } from "./types";

export const DEFAULT_HABITS: Habit[] = [
  { id: "h1", emoji: "📚", name: "Read" },
  { id: "h2", emoji: "🚶", name: "Go on a walk" },
  { id: "h3", emoji: "🥦", name: "Eat healthy" },
  { id: "h4", emoji: "⏳", name: "Study 1 hour" },
  { id: "h5", emoji: "🍺", name: "No alcohol" },
  { id: "h6", emoji: "💸", name: "No spending" },
  { id: "h7", emoji: "⏰", name: "Wake up at 5AM" },
  { id: "h8", emoji: "🛏️", name: "Make bed" },
  { id: "h9", emoji: "🍀", name: "Have a good day" },
];

export const EMOJIS = [
  "📚", "🚶", "🥦", "⏳", "🍺", "💸", "⏰", "🛏️", "🍀",
  "💪", "🧘", "✍️", "🎯", "🏃", "🥗", "💧", "🧠", "🎵",
  "🌅", "🎨", "🏋️", "🧹", "📝", "🌿",
];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const RING_CIRCUMFERENCE = 226.19;
export const DONUT_CIRCUMFERENCE = 301.59;
