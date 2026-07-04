// Domain errors thrown by services and mapped to typed results by actions.
// Keep messages user-safe (no internal details, no user enumeration).

export class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** A unique constraint / duplicate (e.g. email or loginId already taken). */
export class ConflictError extends AppError {}

/** A referenced record does not exist. */
export class NotFoundError extends AppError {}

/** An invite / reset token is missing, wrong type, expired, or already used. */
export class InvalidTokenError extends AppError {
  constructor(message = "This link is invalid or has expired") {
    super(message);
  }
}
