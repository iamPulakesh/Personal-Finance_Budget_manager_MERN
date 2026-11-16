// Logs one line per request: method, URL, status, duration and user.

const SKIPPED_PATHS = new Set(["/api/v1/health"]);

export function requestLogger(req, res, next) {
  // browsers send an OPTIONS before most API calls;
  if (req.method === "OPTIONS" || SKIPPED_PATHS.has(req.path)) return next();

  const startedAt = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    const user = req.user ? ` user=${req.user.id}` : "";
    console.info(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(0)}ms${user}`,
    );
  });

  next();
}
