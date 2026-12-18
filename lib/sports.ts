export type SportId = "badminton" | "padel" | "pickleball" | "tennis";

export interface SportScoringOption {
  id: string;
  label: string;
  ranked: boolean;
}

export interface SportMeta {
  id: SportId;
  name: string;
  shortName: string;
  unitLabel: "Game" | "Set";
  defaultFormat: "singles" | "doubles";
  defaultScoringId: string;
  scoringOptions: SportScoringOption[];
  accentClass: string;
}

export const SPORTS_LIST: SportMeta[] = [
  {
    id: "badminton",
    name: "Badminton",
    shortName: "Badminton",
    unitLabel: "Game",
    defaultFormat: "singles",
    defaultScoringId: "badminton_3x15_bwf_2027",
    scoringOptions: [
      { id: "badminton_3x15_bwf_2027", label: "BWF 3×15 (2027 Standard)", ranked: true },
      { id: "badminton_3x21_classic", label: "Classic 3×21", ranked: true },
      { id: "badminton_custom_casual", label: "Custom Recreational (Casual)", ranked: false },
    ],
    accentClass: "bg-court-soft text-court-strong",
  },
  {
    id: "padel",
    name: "Padel",
    shortName: "Padel",
    unitLabel: "Set",
    defaultFormat: "doubles",
    defaultScoringId: "padel_best_of_3_sets",
    scoringOptions: [
      { id: "padel_best_of_3_sets", label: "Best of 3 Sets (to 6, Tiebreak)", ranked: true },
      { id: "padel_pro_set_9", label: "Pro Set (1×9 Games)", ranked: true },
      { id: "padel_custom_casual", label: "Padel Casual Custom", ranked: false },
    ],
    accentClass: "bg-volt/25 text-court-strong",
  },
  {
    id: "pickleball",
    name: "Pickleball",
    shortName: "Pickleball",
    unitLabel: "Game",
    defaultFormat: "doubles",
    defaultScoringId: "pickleball_3x11",
    scoringOptions: [
      { id: "pickleball_3x11", label: "Best of 3 to 11 (Win by 2)", ranked: true },
      { id: "pickleball_1x15", label: "Single Game to 15", ranked: true },
      { id: "pickleball_custom_casual", label: "Pickleball Casual Custom", ranked: false },
    ],
    accentClass: "bg-trophy-soft text-trophy",
  },
  {
    id: "tennis",
    name: "Tennis",
    shortName: "Tennis",
    unitLabel: "Set",
    defaultFormat: "singles",
    defaultScoringId: "tennis_best_of_3_sets",
    scoringOptions: [
      { id: "tennis_best_of_3_sets", label: "Best of 3 Sets (to 6, Tiebreak)", ranked: true },
      { id: "tennis_fast4", label: "Fast4 Sets (3×4 Games)", ranked: true },
      { id: "tennis_custom_casual", label: "Tennis Casual Custom", ranked: false },
    ],
    accentClass: "bg-smash-soft text-smash",
  },
];

export function normalizeSportId(raw?: string | null): SportId {
  const v = (raw ?? "").toLowerCase().trim();
  if (v === "padel" || v === "pickleball" || v === "tennis") return v;
  return "badminton";
}

export function getSportMeta(raw?: string | null): SportMeta {
  const id = normalizeSportId(raw);
  return SPORTS_LIST.find((s) => s.id === id) ?? SPORTS_LIST[0];
}

export function isDoublesFormat(formatId?: string | null): boolean {
  return (formatId ?? "").toLowerCase().endsWith("_doubles");
}

export function formatIdFor(sportId: SportId, kind: "singles" | "doubles"): string {
  return `${sportId}_${kind}`;
}

export function formatScoringLabel(id: string): string {
  for (const s of SPORTS_LIST) {
    const found = s.scoringOptions.find((o) => o.id === id);
    if (found) return found.label;
  }
  return id.replaceAll("_", " ");
}

