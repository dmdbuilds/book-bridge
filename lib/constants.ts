// Central place to tweak branding, grades, subjects, conditions.
// Everything here is a plain array/object so non-developers can extend it.

export const SCHOOL_NAME = "Dublin Private School";
export const APP_NAME = "BookBridge";
export const APP_TAGLINE = "Pass your schoolbooks on to the next class.";

// Grades parents can list books for. Add/remove freely — the UI adapts.
// Default is high school; extend to ["6","7","8",...] for all grades.
export const GRADES = ["9", "10", "11", "12"] as const;
export type Grade = (typeof GRADES)[number];

// Book condition options.
export const CONDITIONS = ["New", "Like New", "Good", "Fair"] as const;
export type Condition = (typeof CONDITIONS)[number];

// Listing type: offering a book vs looking for one.
export const LISTING_TYPES = [
  { value: "offer", label: "Giving away / selling" },
  { value: "wanted", label: "Looking for" },
] as const;
export type ListingType = (typeof LISTING_TYPES)[number]["value"];

// Listing status.
export const STATUSES = ["available", "claimed"] as const;
export type Status = (typeof STATUSES)[number];

// Subjects, each with a spine color used to color-code cards.
// `color` is the accent (spine), `tint` is a soft background for chips.
export type Subject = {
  name: string;
  color: string;
  tint: string;
};

export const SUBJECTS: Subject[] = [
  { name: "Math", color: "#2563EB", tint: "#E5EDFB" },
  { name: "Biology", color: "#16A34A", tint: "#E3F4E8" },
  { name: "Chemistry", color: "#0D9488", tint: "#DEF3F0" },
  { name: "Physics", color: "#7C3AED", tint: "#EFE7FB" },
  { name: "English", color: "#B91C1C", tint: "#FBE6E6" },
  { name: "History", color: "#B45309", tint: "#FBEFDC" },
  { name: "Geography", color: "#65A30D", tint: "#EEF6DC" },
  { name: "Economics", color: "#EA580C", tint: "#FCEADD" },
  { name: "Computer Science", color: "#0891B2", tint: "#DEF1F6" },
  { name: "Spanish", color: "#DB2777", tint: "#FBE3F0" },
  { name: "French", color: "#9333EA", tint: "#F1E5FB" },
  { name: "Art", color: "#E11D48", tint: "#FBE3E9" },
  { name: "Music", color: "#4F46E5", tint: "#E7E6FB" },
  { name: "Other", color: "#57534E", tint: "#EDEBE9" },
];

export const SUBJECT_NAMES = SUBJECTS.map((s) => s.name);

const SUBJECT_MAP = new Map(SUBJECTS.map((s) => [s.name, s]));

export function subjectStyle(name: string): Subject {
  return SUBJECT_MAP.get(name) ?? SUBJECTS[SUBJECTS.length - 1];
}
