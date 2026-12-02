/**
 * Mauritius National Identity Card (NIC) number checks.
 *
 * Format: 14 characters — the first letter of the holder's surname, the date of
 * birth as DDMMYY, then 7 more letters/digits (the last is a check character).
 * The official check-character formula is not published, so it is NOT verified here;
 * we check shape, a real birth date and age.
 */

export const NIC_PATTERN = /^[A-Z]\d{6}[A-Z0-9]{7}$/;

export type NicCheck =
  | { ok: true; nic: string; birthDate: string; age: number }
  | { ok: false; error: "nicFormat" | "nicDate" | "nicUnderage" };

/** Upper-cases and strips spaces/dashes people type or OCR inserts. */
export function normalizeNic(raw: string): string {
  return raw.toUpperCase().replace(/[\s\-_.]/g, "");
}

export function checkNic(raw: string, today = new Date(), minAge = 18): NicCheck {
  const nic = normalizeNic(raw);
  if (!NIC_PATTERN.test(nic)) return { ok: false, error: "nicFormat" };

  const dd = Number(nic.slice(1, 3));
  const mm = Number(nic.slice(3, 5));
  const yy = Number(nic.slice(5, 7));
  // Two-digit year: anything after this year belongs to the 1900s.
  const thisYY = today.getUTCFullYear() % 100;
  const year = (yy > thisYY ? 1900 : 2000) + yy;
  const birth = new Date(Date.UTC(year, mm - 1, dd));
  if (
    mm < 1 || mm > 12 || dd < 1 ||
    birth.getUTCFullYear() !== year || birth.getUTCMonth() !== mm - 1 || birth.getUTCDate() !== dd
  ) {
    return { ok: false, error: "nicDate" };
  }

  let age = today.getUTCFullYear() - year;
  const beforeBirthday =
    today.getUTCMonth() < mm - 1 || (today.getUTCMonth() === mm - 1 && today.getUTCDate() < dd);
  if (beforeBirthday) age -= 1;
  if (age < minAge) return { ok: false, error: "nicUnderage" };

  return { ok: true, nic, birthDate: birth.toISOString().slice(0, 10), age };
}
