export interface QuickTimePreset {
  label: string;
  value: string; // YYYY-MM-DDTHH:MM (local/SLST)
}

function toDateTimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function nextWeekday(targetDay: number, hour: number, minute: number): Date {
  const now = new Date();
  const d = new Date(now);
  const diff = (targetDay - now.getDay() + 7) % 7;
  d.setDate(now.getDate() + (diff === 0 && now.getHours() >= hour ? 7 : diff));
  d.setHours(hour, minute, 0, 0);
  return d;
}

export function getColomboQuickTimes(): QuickTimePreset[] {
  const now = new Date();
  const tonight = new Date(now);
  tonight.setHours(19, 0, 0, 0);
  if (tonight.getTime() <= now.getTime() + 30 * 60 * 1000) {
    tonight.setDate(tonight.getDate() + 1);
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(18, 30, 0, 0);

  const satMorning = nextWeekday(6, 8, 0);
  const sunEvening = nextWeekday(0, 17, 0);

  return [
    {
      label: tonight.getDate() === now.getDate() ? "Tonight 7 PM" : "Tomorrow 7 PM",
      value: toDateTimeLocal(tonight),
    },
    { label: "Tomorrow 6:30 PM", value: toDateTimeLocal(tomorrow) },
    { label: "Sat 8 AM", value: toDateTimeLocal(satMorning) },
    { label: "Sun 5 PM", value: toDateTimeLocal(sunEvening) },
  ];
}

export function matchAreaForVenue<T extends { code: string; name: string }>(
  venueArea: string,
  areas: T[]
): T | undefined {
  const norm = venueArea.toLowerCase().trim();
  if (!norm) return undefined;
  return (
    areas.find((a) => a.name.toLowerCase().includes(norm)) ??
    areas.find((a) => norm.includes(a.code.replaceAll("-", " "))) ??
    areas.find((a) =>
      norm
        .split(/[\s,/()-]+/)
        .some((tok) => tok.length >= 4 && a.name.toLowerCase().includes(tok))
    )
  );
}

