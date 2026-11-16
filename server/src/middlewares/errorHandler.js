// Turns any error into a JSON response; anything unexpected becomes a generic 500.

import { HTTP_STATUS } from "../constants/httpStatus.js";
import { ApiError } from "../utils/ApiError.js";
import { sendError } from "../utils/apiResponse.js";

const MALFORMED_JSON_ERROR_TYPE = "entity.parse.failed";

function toApiError(err) {
  if (err instanceof ApiError) return err;
  if (err.type === MALFORMED_JSON_ERROR_TYPE) return ApiError.badRequest("Malformed JSON body");
  return null;
}

export function errorHandler(err, _req, res, _next) {
  const apiError = toApiError(err);

  if (apiError) return sendError(res, apiError);

  console.error(err);
  sendError(res, {
    statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: "Internal server error",
  });
}
