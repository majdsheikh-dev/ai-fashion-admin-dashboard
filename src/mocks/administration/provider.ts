import { delay, read, create, weather, type Scenario } from "../operations/provider.ts";
import { Conflict, initial, page } from "../../features/operations/contracts.ts";
import { fixture, fixtureEnd } from "../overview/fixtures.ts";
import { totals, report } from "../../features/weather/domain.ts";
import { period, type AnalyticsProvider } from "../../features/analytics/domain.ts";
import { capabilities, type HealthProvider } from "../../features/system/domain.ts";
import {
  settings,
  type SettingsProvider,
  type Preferences,
} from "../../features/settings/domain.ts";
import { actors, families, outcome } from "../../features/audit/domain.ts";
import { category, severity, assess, decision } from "../../features/security/domain.ts";
import { role, protection } from "../../features/admins/domain.ts";
import {
  command,
  record,
  validate,
  ids,
  type Provider,
  type Kind,
  type Row,
} from "../../features/administration/contracts.ts";
const date = (i: number) => new Date(Date.parse(fixtureEnd) - i * 86400000).toISOString();
export function aggregates(mode: Scenario): AnalyticsProvider {
  const wait = read(mode);
  return {
    async read(n, s) {
      const days = period.parse(n);
      await wait(s);
      const overview = fixture(
        { start: date(n).slice(0, 10), endExclusive: fixtureEnd, days },
        mode.toLowerCase(),
      );
      const [entries, observations] = await Promise.all([
        create("feedback", "Normal").list(
          { ...initial, days: n === 7 ? "7" : "30", size: 50 },
          s,
        ),
        weather("Normal").read(n, s),
      ]);
      const cases = page.parse(entries);
      const feedback = cases.rows.filter((r) => r.category === "General feedback").length;
      const w = totals(report.parse(observations));
      return {
        overview,
        feedback,
        complaints: cases.total - feedback,
        attempts: w.requests,
        failed: w.failed,
      };
    },
  };
}
export function observations(mode: Scenario): HealthProvider {
  const wait = read(mode);
  return {
    async read(s) {
      await wait(s);
      return mode === "Empty"
        ? []
        : [0, 1, 2, 3].map((i) => ({
            component: capabilities[i === 3 ? 0 : i],
            configured: true,
            at: date(i + 1),
            freshness: "Fresh",
            ms: i === 2 || mode === "Partial" ? null : 88 + i * 233,
            state: ["Healthy", "Degraded", "Unavailable", "Healthy"][i],
            error: [null, "Dependency", "Timeout", null][i],
            ...(i === 2 ? { incident: "INC-02" } : {}),
          }));
    },
  };
}
function writer(mode: Scenario) {
  let busy = false,
    fail = mode === "Mutation failure",
    conflict = mode === "Version conflict";
  return async function save<T>(fn: () => T) {
    if (busy) throw Error("Pending");
    busy = true;
    try {
      await delay(350);
      if (conflict) {
        conflict = false;
        throw new Conflict();
      }
      if (fail) {
        fail = false;
        throw Error();
      }
      return structuredClone(fn());
    } finally {
      busy = false;
    }
  };
}
export function preferences(mode: Scenario): SettingsProvider {
  const wait = read(mode),
    write = writer(mode);
  let value: Preferences = { frequency: "Weekly", days: 7, version: 1 };
  return {
    async read(s) {
      await wait(s);
      return { ...value };
    },
    async save(input) {
      const next = settings.parse(input);
      return write(() => {
        if (next.version !== value.version) throw new Conflict();
        value = { ...next, version: value.version + 1 };
        return value;
      });
    },
  };
}
const serial = (i: number) => String(i + 1).padStart(3, "0");
export const auditIds = Array.from({ length: 24 }, (_, i) => "aud_" + serial(i));
function fixtureRow(k: Kind, i: number): Row {
  const code = serial(i),
    created = date(
      k === "security"
        ? ([1, 1.1, 2, 2.1, 2.2, 4, 5, 5.1, 6, 6.1, 6.2, 6.3, 7][i] ?? i - 5)
        : i + 1,
    );
  switch (k) {
    case "admins":
      return record.parse({
        kind: k,
        id: "adm_" + code,
        title:
          ["Aster", "Beryl", "Cove", "Dune", "Echo", "Fern"][i % 6] +
          " " +
          ["Silk", "Linen", "Satin", "Twill"][Math.floor(i / 6)],
        email: "staff" + code + "@example.invalid",
        category: i === 0 ? "Admin" : i === 1 ? "Super Admin" : role.options[1 + (i % 4)],
        status: i % 5 === 4 ? "Suspended" : "Active",
        version: 1,
      });
    case "audit":
      return record.parse({
        kind: k,
        id: auditIds[i],
        title: ["Review label", "Update priority", "Edit draft", "Propose digest"][i % 4],
        category: families[i % 4],
        actor: actors[(i + Math.floor(i / 3)) % 3],
        status: outcome[i % 3],
        created,
        resource: ["Garment", "Case", "Draft", "Preference"][i % 4],
        reference: "sample-" + code,
        ...(i % 2 ? {} : { correlation: "link-" + code }),
        summary: i % 3 ? "No change applied" : "Proposal recorded in sample",
      });
    case "security":
      return record.parse({
        kind: k,
        id: "sec_" + code,
        title: [
          "Sign-in failed",
          "Sample account locked",
          "Session expired",
          "Access denied",
          "Role proposal",
        ][i % 5],
        category: category.options[i % 5],
        status: severity.options[[2, 3, 0, 1, 4, 1, 2, 0][i % 8] ?? 0],
        created,
        outcome: ["Failed", "Blocked", "Completed", "Blocked", "Completed"][i % 5],
        assessment: { state: ["Pending", "Acknowledged", "Reviewed"][i % 3], notes: [] },
        version: 1,
      });
  }
}
function summary(rows: Row[], kind: Kind) {
  const count = (fn: (r: Row) => boolean) => rows.filter(fn).length;
  const state = (v: string) => count((r) => r.status === v);
  return {
    summary: [
      rows.length,
      ...(kind === "admins"
        ? [
            state("Active"),
            state("Suspended"),
            count((r) => r.category === "Super Admin" && r.status === "Active"),
          ]
        : kind === "audit"
          ? outcome.map(state)
          : [
              count((r) => r.title === "Sign-in failed"),
              count((r) => r.title === "Sample account locked"),
              count((r) => r.kind === "security" && r.assessment.state === "Pending"),
            ]),
    ],
    distribution: kind === "security" ? severity.options.map(state) : [],
    trend:
      kind === "security" && rows.length
        ? Array.from({ length: 7 }, (_, i) => {
            const day = date(7 - i).slice(0, 10);
            return {
              date: day,
              events: count((r) => r.kind === "security" && r.created.startsWith(day)),
            };
          })
        : [],
  };
}
export function directory(kind: Kind, mode: Scenario): Provider {
  const wait = read(mode),
    write = writer(mode);
  const rows = Array.from({ length: mode === "Empty" ? 0 : 24 }, (_, i) => fixtureRow(kind, i));
  function find(id: string) {
    ids[kind].parse(id);
    const r = rows.find((x) => x.id === id);
    if (!r) throw Error();
    return r;
  }
  return {
    kind,
    async list(input, s) {
      const f = validate(kind, input);
      await wait(s);
      const match = rows.filter(
        (r) =>
          (f.status === "All" || r.status === f.status) &&
          (f.category === "All" || r.category === f.category) &&
          (f.actor === "All" || (r.kind === "audit" && r.actor === f.actor)) &&
          (f.days === "All" || (r.kind !== "admins" && r.created >= date(Number(f.days)))) &&
          [
            r.title,
            r.id,
            r.kind === "admins" ? r.email : r.kind === "audit" ? r.reference : r.category,
          ]
            .join(" ")
            .toLowerCase()
            .includes(f.search.toLowerCase()),
      );
      const { field, direction } = f.sort;
      function key(r: Row) {
        return field === "created" ? (r.kind === "admins" ? "" : r.created) : r[field];
      }
      match.sort(
        (a, b) =>
          key(a).localeCompare(key(b)) * (direction === "asc" ? 1 : -1) ||
          a.id.localeCompare(b.id),
      );
      return structuredClone({
        rows: match.slice((f.page - 1) * f.size, f.page * f.size),
        total: match.length,
        ...summary(rows, kind),
      });
    },
    async detail(id, s) {
      await wait(s);
      if (mode === "Missing detail") throw Error();
      return structuredClone(find(id));
    },
    async save(input) {
      const { id, version, edit } = command.parse(input);
      return write(() => {
        if (kind === "audit") throw Error();
        if (edit.action === "Draft invitation") {
          const title = edit.alias + " Draft";
          if (
            id !== null ||
            version !== 0 ||
            kind !== "admins" ||
            rows.length >= 99 ||
            rows.some((r) => r.title.toLowerCase() === title.toLowerCase())
          )
            throw Error();
          const code = serial(rows.length);
          const draft = record.parse({
            kind,
            id: "adm_" + code,
            title,
            email: "staff" + code + "@example.invalid",
            version: 1,
            status: "Invitation draft",
            category: edit.role,
          });
          rows.push(draft);
          return draft;
        }
        if (!id || mode === "Missing detail") throw Error();
        const old = find(id);
        if (old.kind === "audit" || old.version !== version) throw new Conflict();
        const next = structuredClone(old);
        if (next.kind === "admins") {
          if (
            protection(
              next,
              rows.filter((r) => r.category === "Super Admin" && r.status === "Active").length,
            )
          )
            throw Error();
          if (edit.action === "Change role" && edit.role !== next.category)
            next.category = edit.role;
          else if (edit.action === "Suspend" && next.status === "Active")
            next.status = "Suspended";
          else if (edit.action === "Reactivate" && next.status === "Suspended")
            next.status = "Active";
          else throw Error();
        } else {
          if (
            edit.action === "Change role" ||
            edit.action === "Suspend" ||
            edit.action === "Reactivate"
          )
            throw Error();
          next.assessment = assess(next, decision.parse(edit));
        }
        next.version++;
        const saved = record.parse(next);
        rows[rows.indexOf(old)] = saved;
        return saved;
      });
    },
  };
}
