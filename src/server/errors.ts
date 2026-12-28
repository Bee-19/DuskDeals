/**
 * Error with an HTTP status. errorResponse() in src/server/http.ts shows its
 * message to the user (a plain `new Error()` only shows "Something went wrong").
 * Use it in services:  throw new AppError("You already have a shop", 409)
 */
export class AppError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}
