import { useState } from "react";
import { Card } from "@/components/ui/card";
import { TableSelect } from "@/components/data-table/controls";
import { role, grants } from "./domain";
export function Matrix() {
  const [choice, set] = useState("All");
  const visible = role.options
    .map((name, i) => ({ name, i }))
    .filter((c) => choice === "All" || choice === c.name);
  return (
    <Card className="text-sm">
      <details>
        <summary className="cursor-pointer font-semibold">
          Roles and permissions · PROPOSED
        </summary>
        <p className="my-3">
          R · Read. W · Listed change only. Dash · Denied. Support is limited to assigned cases
          and minimal linked identity. No permission is enforced here.
        </p>
        <TableSelect
          label="Inspect role"
          value={choice}
          options={["All", ...role.options].map((value) => ({
            value,
            label: value === "All" ? "All roles" : value,
          }))}
          onChange={set}
        />
        <div
          className="mt-2 overflow-auto"
          role="region"
          aria-label="Permission matrix"
          tabIndex={0}
        >
          <table className="w-full text-left [&_td]:p-2 [&_th]:p-2">
            <thead>
              <tr>
                <th>Resource and scope</th>
                {visible.map((c) => (
                  <th key={c.name}>{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grants.map(([name, scope, ...cells]) => (
                <tr key={name} className="border-t">
                  <th scope="row">
                    {name}
                    <span className="block font-normal text-muted-foreground">{scope}</span>
                  </th>
                  {visible.map((c) => (
                    <td key={c.name}>{cells[c.i]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}
