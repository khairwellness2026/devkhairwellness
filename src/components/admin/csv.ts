/**
 * Safely escapes a CSV cell according to RFC 4180 while preventing spreadsheet
 * formula injection without corrupting standard international phone numbers
 * (e.g. "+91 94473 60870").
 */
const SAFE_PHONE_PATTERN = /^[+-]\d[\d\s]{4,24}$/;

export function escapeSafeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const trimmed = str.trim();

  let needsEscape = false;
  if (/^[=@\t\r]/.test(str)) {
    needsEscape = true;
  } else if (/^[+-]/.test(str)) {
    needsEscape = !SAFE_PHONE_PATTERN.test(trimmed);
  }

  const neutralized = needsEscape ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
