// Login ID generation.
// Format: [company initials][first 2 of first name][first 2 of last name][join year][4-digit serial]
// e.g. Acme + John Doe, joined 2020, 9th hire that year -> "ACJODO20200009".

function twoLetters(value: string): string {
  const letters = value.replace(/[^A-Za-z]/g, "");
  return letters.slice(0, 2).toUpperCase().padEnd(2, "X");
}

/** Derive the company prefix (first two letters of the company name). */
export function companyInitials(companyName: string): string {
  return twoLetters(companyName);
}

export function buildLoginId(params: { companyInitials: string; firstName: string; lastName: string; joinYear: number; serial: number }): string {
  const first = twoLetters(params.firstName);
  const last = twoLetters(params.lastName);
  const serial = String(params.serial).padStart(4, "0");
  return `${params.companyInitials}${first}${last}${params.joinYear}${serial}`;
}
