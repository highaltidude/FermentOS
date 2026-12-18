import pino from "pino";
import { createLogCapture } from "./logCapture";

const isProduction = process.env.NODE_ENV === "production";

/**
 * Warnings and errors, held until services/errorLog.ts writes them to the
 * database for Settings → Updates. Log with `noCapture: true` to keep a line
 * out of it.
 */
export const logCapture = createLogCapture();

const level = process.env.LOG_LEVEL ?? "info";

export const logger = pino(
  {
    level,
    // Much of the code logs errors as `{ e }` or `{ error }`; without these
    // an Error would log as `{}`, losing its message and stack.
    serializers: { e: pino.stdSerializers.err, error: pino.stdSerializers.err },
    redact: [
      "req.headers.authorization",
      "req.headers.cookie",
      "res.headers['set-cookie']",
    ],
  },
  pino.multistream([
    {
      level: level as pino.Level,
      stream: isProduction
        ? pino.destination(1)
        : pino.transport({ target: "pino-pretty", options: { colorize: true } }),
    },
    { level: "warn", stream: { write: (line: string) => logCapture.write(line) } },
  ]),
);
