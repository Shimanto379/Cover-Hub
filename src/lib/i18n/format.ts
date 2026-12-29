const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

const BENGALI_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const;

const ENGLISH_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/**
 * Convert ASCII digits (0-9) in a string or number to Bengali digits (০-৯).
 */
export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
}

/**
 * Format an ISO date string (YYYY-MM-DD) for cover pages in English or Bengali.
 * Falls back to returning the original string if unparseable.
 */
export function formatCoverDate(
  isoDate: string,
  options: { lang: "en" | "bn"; useBengaliDigits?: boolean }
): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return "";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return options.useBengaliDigits ? toBengaliDigits(trimmed) : trimmed;
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
    return options.useBengaliDigits ? toBengaliDigits(trimmed) : trimmed;
  }

  if (options.lang === "bn") {
    const formatted = `${day} ${BENGALI_MONTHS[monthIndex]}, ${year}`;
    return options.useBengaliDigits !== false ? toBengaliDigits(formatted) : formatted;
  }

  const formatted = `${day} ${ENGLISH_MONTHS[monthIndex]} ${year}`;
  return options.useBengaliDigits ? toBengaliDigits(formatted) : formatted;
}
