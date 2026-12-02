/**
 * Identity document numbers accepted for Resell verification.
 *
 * - Mauritian National Identity Card (NIC): 14 characters, a letter then 13 letters/digits
 *   (in practice: surname initial, 6 digits, 7 letters/digits). Only the FORMAT is checked:
 *   we deliberately do not read a birth date out of it, and the official check-character
 *   formula is not published.
 * - Passport (for foreign residents and visitors): issuing country from
 *   public/data/passport-countries.json + a 5-12 character passport number with at least
 *   one digit. On the device, /verify also reads the passport's machine-readable zone (MRZ)
 *   and checks the number's ICAO 9303 check digit.
 */
import countryData from "../../public/data/passport-countries.json";

export type DocType = "nic" | "passport";

export const PASSPORT_COUNTRY_CODES: ReadonlySet<string> = new Set(
  countryData.groups.flatMap((g) => g.countries.map((c) => c.code)),
);

export const NIC_PATTERN = /^[A-Z][A-Z0-9]{13}$/;
export const PASSPORT_PATTERN = /^(?=.*\d)[A-Z0-9]{5,12}$/;

export type DocCheck =
  | { ok: true; docType: DocType; country: string; number: string }
  | { ok: false; error: "nicFormat" | "passportFormat" | "countryMissing" };

/** Upper-cases and strips spaces, dashes, dots and the MRZ filler "<". */
export function normalizeDocNumber(raw: string): string {
  return raw.toUpperCase().replace(/[\s\-_.<]/g, "");
}

export function checkDocument(docType: DocType, rawNumber: string, rawCountry?: string): DocCheck {
  const number = normalizeDocNumber(rawNumber);
  if (docType === "nic") {
    return NIC_PATTERN.test(number)
      ? { ok: true, docType, country: "MUS", number }
      : { ok: false, error: "nicFormat" };
  }
  const country = (rawCountry || "").trim().toUpperCase();
  if (!PASSPORT_COUNTRY_CODES.has(country)) return { ok: false, error: "countryMissing" };
  if (!PASSPORT_PATTERN.test(number)) return { ok: false, error: "passportFormat" };
  return { ok: true, docType, country, number };
}

/** ICAO 9303 check digit (weights 7,3,1; digits = value, A-Z = 10-35, "<" = 0). */
export function mrzCheckDigit(field: string): number {
  const weights = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < field.length; i++) {
    const ch = field[i]!;
    const v = ch === "<" ? 0 : /\d/.test(ch) ? Number(ch) : ch.charCodeAt(0) - 55;
    sum += v * weights[i % 3]!;
  }
  return sum % 10;
}
