export interface FacultyOption {
  id: string;
  th: string;
  en: string;
}

export const FACULTIES: readonly FacultyOption[] = [
  { id: "ENGINEERING", th: "คณะวิศวกรรมศาสตร์", en: "Engineering" },
  { id: "ARCHITECTURE", th: "คณะสถาปัตยกรรมศาสตร์", en: "Architecture" },
  { id: "BUSINESS_ADMINISTRATION", th: "คณะบริหารธุรกิจ", en: "Business Administration" },
  { id: "COMMUNICATION_ARTS", th: "คณะนิเทศศาสตร์", en: "Communication Arts" },
  { id: "LAW", th: "คณะนิติศาสตร์", en: "Law" },
  { id: "LIBERAL_ARTS", th: "คณะศิลปศาสตร์", en: "Liberal Arts" },
  { id: "PSYCHOLOGY", th: "คณะจิตวิทยา", en: "Psychology" },
  { id: "SCIENCE_AND_TECHNOLOGY", th: "คณะวิทยาศาสตร์และเทคโนโลยี", en: "Science and Technology" },
  { id: "NURSING", th: "คณะพยาบาลศาสตร์", en: "Nursing" },
  { id: "SPORTS_SCIENCE", th: "คณะวิทยาศาสตร์การกีฬา", en: "Sports Science" },
  { id: "AVIATION", th: "สถาบันพัฒนาบุคลากรการบิน", en: "Aviation Personnel Development" },
  { id: "OTHER", th: "อื่นๆ", en: "Other" },
] as const;

export const FACULTY_IDS = new Set(FACULTIES.map(f => f.id));

const LEGACY_EN_MAP: Record<string, string> = {
  engineering: "ENGINEERING",
  architecture: "ARCHITECTURE",
  "architecture and design": "ARCHITECTURE",
  "business administration": "BUSINESS_ADMINISTRATION",
  "communication arts": "COMMUNICATION_ARTS",
  law: "LAW",
  "liberal arts": "LIBERAL_ARTS",
  psychology: "PSYCHOLOGY",
  "science and technology": "SCIENCE_AND_TECHNOLOGY",
  nursing: "NURSING",
  "sports science": "SPORTS_SCIENCE",
  other: "OTHER",
};

export function facultyLabel(value: string, locale: "th" | "en" = "en"): string {
  const trimmed = value.trim();
  const byId = FACULTIES.find(f => f.id === trimmed);
  if (byId) return locale === "th" ? byId.th : byId.en;

  const legacyId = LEGACY_EN_MAP[trimmed.toLowerCase()];
  if (legacyId) {
    const match = FACULTIES.find(f => f.id === legacyId);
    if (match) return locale === "th" ? match.th : match.en;
  }

  return trimmed;
}
