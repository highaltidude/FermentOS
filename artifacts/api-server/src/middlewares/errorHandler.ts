import type { ErrorRequestHandler } from "express";
import { STATUS_CODES } from "http";

type HttpishError = {
  status?: unknown;
  statusCode?: unknown;
  expose?: unknown;
  message?: unknown;
};

/**
 * The status and message to answer an error with. Server faults (5xx) never
 * show their message. Client errors do: in production only when the error
 * marks it safe (`expose`, as body-parser and http-errors set it), so a
 * malformed or oversized JSON body reads as what it is rather than as
 * "Internal server error".
 */
export function errorResponse(err: unknown, isProduction: boolean): { status: number; message: string } {
  const e = (err ?? {}) as HttpishError;
  const raw = typeof e.status === "number" ? e.status : typeof e.statusCode === "number" ? e.statusCode : 500;
  const status = Number.isInteger(raw) && raw >= 400 && raw <= 599 ? raw : 500;

  if (status >= 500) return { status, message: "Internal server error" };

  const own = typeof e.message === "string" && e.message ? e.message : null;
  if (!isProduction || e.expose === true) {
    return { status, message: own ?? STATUS_CODES[status] ?? "Request failed" };
  }
  return { status, message: STATUS_CODES[status] ?? "Request failed" };
}

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  const { status, message } = errorResponse(err, process.env.NODE_ENV === "production");
  if (status >= 500) req.log.error({ err, status }, "Unhandled error");
  else req.log.warn({ err, status }, "Request error");
  res.status(status).json({ error: message });
};

export default errorHandler;
