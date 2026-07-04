// Small presentation helpers for employees.

export function fullName(e: { firstName: string; lastName: string }): string {
  return `${e.firstName} ${e.lastName}`.trim();
}

/** Up to two uppercase initials for avatar fallbacks. */
export function initials(e: { firstName: string; lastName: string }): string {
  return `${e.firstName.charAt(0)}${e.lastName.charAt(0)}`.toUpperCase();
}
