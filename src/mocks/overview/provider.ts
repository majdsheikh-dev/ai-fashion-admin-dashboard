import { fixture } from "./fixtures.ts";
export { fixtureEnd } from "./fixtures.ts";
import { rangeSchema, type OverviewProvider } from "../../features/overview/contracts.ts";

export const scenarios = {
  normal: "Normal",
  slow: "Slow loading",
  empty: "Empty",
  partial: "Partial data",
  offline: "Unavailable service",
  failure: "Failure then retry",
};
export type Scenario = keyof typeof scenarios;

export function createPreviewProvider(scenario: Scenario): OverviewProvider {
  let loaded = false;
  let failNext = scenario === "failure";
  return async (input, signal) => {
    if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test")
      throw new Error("Preview unavailable");
    const range = rangeSchema.parse(input);
    signal.throwIfAborted();
    await new Promise<void>((resolve, reject) => {
      const cancel = () => {
        clearTimeout(timer);
        reject(signal.reason);
      };
      const timer = setTimeout(
        () => {
          signal.removeEventListener("abort", cancel);
          resolve();
        },
        scenario === "slow" ? 5000 : loaded ? 450 : 0,
      );
      signal.addEventListener("abort", cancel, { once: true });
    });
    signal.throwIfAborted();
    loaded = true;
    if (failNext) {
      failNext = false;
      throw new Error("Synthetic overview failure");
    }
    return fixture(range, scenario);
  };
}
