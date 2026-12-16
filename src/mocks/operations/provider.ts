import { categories, status, priority, transitions } from "../../features/feedback/domain.ts";
import {
  categories as types,
  status as stages,
  start,
} from "../../features/notifications/domain.ts";
import { period, type WeatherProvider } from "../../features/weather/domain.ts";
import {
  record,
  command,
  request,
  target,
  Conflict,
  type Row,
  type Provider,
  type Kind,
} from "../../features/operations/contracts.ts";
export const scenarios = [
  "Normal",
  "Slow",
  "Empty",
  "Partial",
  "Provider failure",
  "Missing detail",
  "Mutation failure",
  "Version conflict",
] as const;
export type Scenario = (typeof scenarios)[number];
function guard() {
  if (!["development", "test"].includes(process.env.NODE_ENV))
    throw Error("Operations preview unavailable");
}
export function delay(ms: number, s?: AbortSignal) {
  guard();
  s?.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    function cancel() {
      clearTimeout(t);
      reject(s?.reason);
    }
    const t = setTimeout(() => {
      s?.removeEventListener("abort", cancel);
      resolve();
    }, ms);
    s?.addEventListener("abort", cancel, { once: true });
  });
}
const date = (i: number) => new Date(Date.parse(start) - i * 86400000).toISOString();
export function read(mode: Scenario) {
  guard();
  let fail = mode === "Provider failure";
  return async (s: AbortSignal) => {
    await delay(mode === "Slow" ? 4000 : 180, s);
    if (fail) {
      fail = false;
      throw Error();
    }
  };
}
export function weather(mode: Scenario): WeatherProvider {
  const wait = read(mode);
  return {
    async read(n, s) {
      period.parse(n);
      await wait(s);
      const empty = mode === "Empty",
        partial = mode === "Partial";
      return {
        days: Array.from({ length: empty ? 0 : n }, (_, i) => ({
          date: date(n - i).slice(0, 10),
          requests: 140 + (((n - i) * 73) % 125),
          failed: 3 + ((n - i) % 9),
          latency: partial ? null : 110 + ((n - i) % 11) * 7,
        })),
        recent: Array.from({ length: empty ? 0 : 8 }, (_, i) => ({
          time: date((i + 1) / 1440),
          outcome: [
            "Success",
            "Timeout",
            "Success",
            "Unavailable",
            "Invalid response",
            "Success",
            "Success",
            "Success",
          ][i],
          ms: partial ? null : 103 + i * 17,
        })),
      };
    },
  };
}
function id(kind: Kind, i: number) {
  return (kind === "feedback" ? "fb_" : "nt_") + (0xabc12340 + i).toString(16);
}
function fixture(kind: Kind, i: number, partial: boolean) {
  const base = {
    id: id(kind, i),
    kind,
    version: 1,
    created: date(i + 1),
    updated: date(i + 1),
  };
  return record.parse(
    kind === "feedback"
      ? {
          ...base,
          title:
            [
              "Saved outfits disappear",
              "Incorrect sleeve label",
              "Repeated outfit ideas",
              "Profile settings reset",
              "Forecast unavailable",
              "More color options",
            ][i % 6] +
            " · " +
            (i + 1),
          category: categories[i % 6],
          priority: priority.options[(i + Math.floor(i / 6)) % 3],
          status: status.options[i % 4],
          message: partial
            ? null
            : "The sample tester reported this issue while browsing the wardrobe. Please review the affected screen.",
          notes: [],
          response: null,
          history: ["Case created"],
        }
      : {
          ...base,
          title:
            [
              "Seasonal collection",
              "New wardrobe tools",
              "Review your wardrobe",
              "Style guide",
            ][i % 4] +
            " · " +
            (i + 1),
          message: "Explore the latest changes in your sample wardrobe.",
          audience: "Preview testers",
          category: types[i % 4],
          status: stages.options[i % 3],
          time: i % 3 ? date(-40) : null,
        },
  );
}
export function create(kind: Kind, mode: Scenario): Provider {
  const wait = read(mode),
    rows = Array.from({ length: mode === "Empty" ? 0 : 32 }, (_, i) =>
      fixture(kind, i, mode === "Partial" && i === 0),
    );
  const states: string[] = kind === "feedback" ? status.options : stages.options;
  let fail = mode === "Mutation failure",
    conflict = mode === "Version conflict",
    serial = 32,
    tick = 0;
  function find(key: string) {
    target.parse(key);
    const r = rows.find((x) => x.id === key);
    if (!r) throw Error();
    return r;
  }
  return {
    kind,
    async list(input, s) {
      const f = request.parse(input);
      await wait(s);
      if (
        !["All", ...states].includes(f.status) ||
        !["All", ...(kind === "feedback" ? categories : types)].includes(f.category) ||
        !["All", ...(kind === "feedback" ? priority.options : [])].includes(f.priority)
      )
        throw Error();
      const match = rows.filter(
        (r) =>
          (r.title + " " + r.id).toLowerCase().includes(f.search.toLowerCase()) &&
          (f.status === "All" || r.status === f.status) &&
          (f.category === "All" || r.category === f.category) &&
          (f.priority === "All" || (r.kind === "feedback" && r.priority === f.priority)) &&
          (f.days === "All" || r.created >= date(Number(f.days))),
      );
      const { field, direction } = f.sort;
      match.sort(
        (a, b) =>
          a[field].localeCompare(b[field]) * (direction === "asc" ? 1 : -1) ||
          a.id.localeCompare(b.id),
      );
      return structuredClone({
        rows: match.slice((f.page - 1) * f.size, f.page * f.size),
        total: match.length,
        counts: states.map((v) => rows.filter((r) => r.status === v).length),
      });
    },
    async detail(key, s) {
      await wait(s);
      if (mode === "Missing detail") throw Error();
      return structuredClone(find(key));
    },
    async save(input) {
      const { id: key, version, edit } = command.parse(input);
      await delay(450);
      if (conflict) {
        conflict = false;
        throw new Conflict();
      }
      if (fail) {
        fail = false;
        throw Error();
      }
      const old = key ? find(key) : null;
      if (version !== (old?.version ?? 0)) throw new Conflict();
      const now = new Date(Date.parse(start) + tick * 1000).toISOString();
      let next: Row;
      if (old?.kind === "feedback") {
        const copy = structuredClone(old);
        switch (edit.action) {
          case "Status":
            if (!transitions[old.status]?.includes(edit.value)) throw Error();
            copy.status = edit.value;
            break;
          case "Priority":
            copy.priority = edit.value;
            break;
          case "Internal note":
            copy.notes.push(edit.value);
            break;
          case "Response draft":
            copy.response = edit.value;
            break;
          default:
            throw Error();
        }
        copy.history.push(
          now +
            " · " +
            edit.action +
            (edit.action === "Status" || edit.action === "Priority" ? " → " + edit.value : ""),
        );
        next = copy;
      } else if (
        kind === "notifications" &&
        edit.action === "Save draft" &&
        (!old || old.status === "Draft")
      ) {
        if (
          !old &&
          rows.some(
            (r) =>
              r.kind === "notifications" &&
              r.status === "Draft" &&
              r.title === edit.value.title,
          )
        )
          throw Error();
        next = {
          ...edit.value,
          id: key ?? id(kind, serial),
          kind,
          status: "Draft",
          created: old?.created ?? now,
          updated: now,
          version: 1,
        };
      } else if (
        old?.kind === "notifications" &&
        old.status === "Draft" &&
        old.time &&
        edit.action === "Schedule"
      )
        next = { ...old, status: "Scheduled preview" };
      else if (
        old?.kind === "notifications" &&
        old.status === "Scheduled preview" &&
        edit.action === "Cancel schedule"
      )
        next = { ...old, status: "Cancelled preview" };
      else throw Error();
      const saved = record.parse({ ...next, version: version + 1, updated: now });
      if (old) rows[rows.indexOf(old)] = saved;
      else {
        rows.unshift(saved);
        serial++;
      }
      tick++;
      return structuredClone(saved);
    },
  };
}
