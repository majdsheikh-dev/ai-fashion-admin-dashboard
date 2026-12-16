import "server-only";
import { parseServerEnvironment } from "./environment";

export const serverEnv = parseServerEnvironment(
  { DASHBOARD_DATA_MODE: process.env.DASHBOARD_DATA_MODE },
  process.env.NODE_ENV,
);
