import pino, { type Logger } from "pino";
import { env } from "./env";

export const logger: Logger = pino({
  level: env.LOG_LEVEL,
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createRequestLogger(requestId: string): Logger {
  return logger.child({ requestId });
}

export type { Logger };
