// Error class with an HTTP status, so services can throw errors the API knows how to send.

import { HTTP_STATUS } from "../constants/httpStatus.js";

export class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }

  static badRequest(message, errors) {
    return new ApiError(HTTP_STATUS.BAD_REQUEST, message, errors);
  }

  static unauthorized(message) {
    return new ApiError(HTTP_STATUS.UNAUTHORIZED, message);
  }

  static notFound(message) {
    return new ApiError(HTTP_STATUS.NOT_FOUND, message);
  }

  static conflict(message) {
    return new ApiError(HTTP_STATUS.CONFLICT, message);
  }

  static tooManyRequests(message) {
    return new ApiError(HTTP_STATUS.TOO_MANY_REQUESTS, message);
  }
}
