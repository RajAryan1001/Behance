// Operational error carrying an HTTP status. Thrown from services, rendered by the error middleware.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }

  static badRequest(msg = 'Bad request', details) { return new ApiError(400, msg, details) }
  static unauthorized(msg = 'Please sign in to continue') { return new ApiError(401, msg) }
  static forbidden(msg = 'You are not allowed to do that') { return new ApiError(403, msg) }
  static notFound(msg = 'Not found') { return new ApiError(404, msg) }
  static conflict(msg = 'Conflict') { return new ApiError(409, msg) }
  static tooMany(msg = 'Too many attempts, try again later') { return new ApiError(429, msg) }
}
