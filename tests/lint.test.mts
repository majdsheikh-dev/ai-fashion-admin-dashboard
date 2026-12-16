import assert from "node:assert/strict";
import { test } from "node:test";
import { ESLint } from "eslint";

test("the TSX configuration rejects framework, React, Hooks, TypeScript and accessibility mistakes", async () => {
  const [result] = await new ESLint().lintText(
    `
  import { useState } from "react";
  export function Example({items}: any) {
    if(items) useState(0);
    return <div onClick={()=>{}}><img src="/example.png"/>{items.map(item=><span>{item}</span>)}</div>;
  }
 `,
    { filePath: "src/app/probe.tsx" },
  );
  const rules = result?.messages.map((m) => m.ruleId) ?? [];
  for (const rule of [
    "@next/next/no-img-element",
    "react-x/no-missing-key",
    "react-hooks/rules-of-hooks",
    "@typescript-eslint/no-explicit-any",
    "no-restricted-syntax",
  ]) {
    assert.ok(rules.includes(rule), `Expected ${rule}, got ${rules.join(", ")}`);
  }
  assert.equal(rules.filter((rule) => rule === "no-restricted-syntax").length, 2);
});
