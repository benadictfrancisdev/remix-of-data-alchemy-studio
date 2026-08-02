/**
 * Minimal request-tracing helpers shared by all edge functions.
 *
 * Every request gets a stable id: either the caller-supplied `x-request-id`
 * (so a browser trace and a server log line can be correlated) or a freshly
 * generated uuid. The id is echoed back on the response so failures reported
 * by users can be located in the function logs.
 */
export function getRequestId(req: Request): string {
  const supplied = req.headers.get("x-request-id") ?? req.headers.get("X-Request-Id");
  if (supplied && /^[A-Za-z0-9._:-]{8,120}$/.test(supplied)) return supplied;
  return crypto.randomUUID();
}

export const traceHeaders = (requestId: string): Record<string, string> => ({
  "x-request-id": requestId,
});

/** Structured single-line log so logs stay greppable by request id. */
export function logEvent(
  requestId: string,
  fn: string,
  level: "info" | "warn" | "error",
  message: string,
  fields: Record<string, unknown> = {},
) {
  const line = JSON.stringify({ ts: new Date().toISOString(), rid: requestId, fn, level, message, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}
