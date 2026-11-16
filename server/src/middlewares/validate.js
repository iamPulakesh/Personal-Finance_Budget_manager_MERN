// Checks a request against a Zod schema and puts the cleaned data on req.validated.

import { ApiError } from "../utils/ApiError.js";

const toFieldErrors = (issues) =>
  issues.map(({ path, message }) => ({ field: path.slice(1).join("."), message }));

// Results go on req.validated because req.query is read-only in Express 5
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({ body: req.body, query: req.query, params: req.params });

  if (!result.success) {
    return next(ApiError.badRequest("Validation failed", toFieldErrors(result.error.issues)));
  }

  req.validated = result.data;
  next();
};
