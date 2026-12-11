export interface ExactAgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalMonths: number;
  dobFormatted: string;
  targetFormatted: string;
}

function parseIsoDate(isoDate: string): {
  year: number;
  month: number;
  day: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const test = new Date(Date.UTC(year, month - 1, day));
  if (
    test.getUTCFullYear() !== year ||
    test.getUTCMonth() !== month - 1 ||
    test.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function formatDisplayDate(year: number, month: number, day: number): string {
  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  return `${dd}-${mm}-${year}`;
}

/**
 * Calculates calendar-accurate exact age (Years, Months, Days) between two
 * YYYY-MM-DD dates using UTC calendar arithmetic to prevent timezone drift.
 */
export function calculateExactAge(
  dobIso: string,
  targetIso: string
): ExactAgeResult {
  const dob = parseIsoDate(dobIso);
  if (!dob) {
    throw new Error("Please enter a valid Date of Birth.");
  }

  const target = parseIsoDate(targetIso);
  if (!target) {
    throw new Error("Please enter a valid Target Date.");
  }

  const dobUtc = Date.UTC(dob.year, dob.month - 1, dob.day);
  const targetUtc = Date.UTC(target.year, target.month - 1, target.day);

  if (dobUtc > targetUtc) {
    throw new Error("Date of Birth cannot be after the Target Date.");
  }

  let years = target.year - dob.year;
  let months = target.month - dob.month;
  let days = target.day - dob.day;

  if (days < 0) {
    // Days in the month immediately preceding target.month
    const daysInPrevMonth = new Date(
      Date.UTC(target.year, target.month - 1, 0)
    ).getUTCDate();
    days += daysInPrevMonth;
    months -= 1;
  }

  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const totalDays = Math.round((targetUtc - dobUtc) / 86_400_000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalMonths = years * 12 + months;

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks,
    totalMonths,
    dobFormatted: formatDisplayDate(dob.year, dob.month, dob.day),
    targetFormatted: formatDisplayDate(target.year, target.month, target.day),
  };
}
