import {
  changeRequest,
  listRequest,
  userId,
  type UserDetails,
  type ListRequest,
} from "../../features/users/contracts.ts";
import { UserDataError, type UsersProvider } from "../../features/users/provider.ts";
import { createRecords, cutoff, day } from "./fixtures.ts";
export { sampleIds } from "./fixtures.ts";

export const scenarios = {
  normal: "Normal",
  slow: "Slow loading",
  empty: "Empty dataset",
  failure: "Failure then retry",
  unavailable: "Details unavailable",
  mutation: "Mutation failure",
};
export type Scenario = keyof typeof scenarios;

function guard() {
  if (process.env.NODE_ENV !== "development" && process.env.NODE_ENV !== "test")
    throw new Error("Preview unavailable");
}

export function selectPage(
  data: UserDetails[],
  { filters, sort, page, pageSize }: ListRequest,
) {
  const query = filters.search.toLowerCase();
  const matches = data.filter(
    (row) =>
      (filters.status === "all" || row.status === filters.status) &&
      (filters.period === "all" ||
        Date.parse(row.registeredAt) >= cutoff - Number(filters.period) * day) &&
      [row.name, row.email, row.id].some((value) => value.toLowerCase().includes(query)),
  );
  const value = (row: UserDetails) =>
    sort.field === "generated" ? row.recommendations.generated : row[sort.field];
  matches.sort((a, b) => {
    const x = value(a),
      y = value(b);
    if (x === y) return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    if (x === null) return 1;
    if (y === null) return -1;
    return (x < y ? -1 : 1) * (sort.direction === "asc" ? 1 : -1);
  });
  const active = data.filter((row) => row.status === "active").length;
  const start = (page - 1) * pageSize;
  return {
    page,
    pageSize,
    total: matches.length,
    accounts: { active, suspended: data.length - active },
    rows: matches.slice(start, start + pageSize).map((row) => {
      const {
        id,
        name,
        email,
        status,
        registeredAt,
        lastActiveAt,
        wardrobeItems,
        recommendations,
      } = row;
      return {
        id,
        name,
        email,
        status,
        registeredAt,
        lastActiveAt,
        wardrobeItems,
        recommendations: { ...recommendations },
      };
    }),
  };
}

function wait(ms: number, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    function cancel() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    signal.addEventListener("abort", cancel, { once: true });
  });
}
export function createUsersProvider(scenario: Scenario): UsersProvider {
  guard();
  const data = scenario === "empty" ? [] : createRecords();
  let loaded = false;
  let fail = scenario === "failure";
  async function read(signal: AbortSignal) {
    await wait(scenario === "slow" ? 5000 : loaded ? 250 : 0, signal);
    signal.throwIfAborted();
    loaded = true;
    if (fail) {
      fail = false;
      throw new UserDataError("unavailable");
    }
  }
  function find(id: string) {
    const row = data.find((user) => user.id === id);
    if (!row) throw new UserDataError("not-found");
    return row;
  }
  return {
    async list(input, signal) {
      guard();
      const request = listRequest.parse(input);
      await read(signal);
      return selectPage(data, request);
    },
    async detail(id, signal) {
      guard();
      userId.parse(id);
      await read(signal);
      if (scenario === "unavailable") throw new UserDataError("unavailable");
      return structuredClone(find(id));
    },
    async change(input) {
      guard();
      const request = changeRequest.parse(input);
      await wait(650, new AbortController().signal);
      if (scenario === "mutation") throw new UserDataError("unavailable");
      const row = find(request.id);
      if (row.status !== request.from || row.version !== request.version)
        throw new UserDataError("conflict");
      row.status = request.to;
      row.version++;
      return { updated: structuredClone(row) };
    },
  };
}
