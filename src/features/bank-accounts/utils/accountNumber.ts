import { randomInt } from "node:crypto";

/** Public 12-digit identifier for an internal Riven account. */
export function generateAccountNumber(): string {
  return randomInt(100_000_000_000, 1_000_000_000_000).toString();
}
