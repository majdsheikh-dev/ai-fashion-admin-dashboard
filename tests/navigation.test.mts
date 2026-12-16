import assert from "node:assert/strict";
import { test } from "node:test";
import {
  destinationFor,
  destinations,
  groups,
  modules,
  searchDestinations,
} from "../src/config/navigation.ts";

test("the navigation map has unique, canonical and internal destinations", () => {
  assert.equal(destinations.length, 15);
  assert.equal(new Set(destinations.map((item) => item.href)).size, 15);
  assert.deepEqual([...new Set(destinations.map((item) => item.group))], groups);
  for (const item of destinations) {
    assert.match(item.href, /^\/dashboard(?:\/[a-z-]+)*$/);
    assert.equal(destinationFor(item.href), item);
  }
});

test("paths match exactly and external or ambiguous targets are rejected", () => {
  assert.equal(destinationFor("/dashboard/ai/color-style"), modules.color);
  for (const path of [
    "/dashboard/ai",
    "/dashboard/users-other",
    "/dashboard/users/1",
    "/dashboard?next=https://example.com",
    "/dashboard/../",
    "//example.com",
    "javascript:void(0)",
    "https://example.com",
  ]) {
    assert.equal(destinationFor(path), undefined);
  }
});

test("search uses labels, groups and keywords without interpreting URLs", () => {
  assert.deepEqual(searchDestinations("   FoReCaSt "), [modules.weather]);
  assert.deepEqual(searchDestinations("AI vision"), [modules.recognition]);
  assert.deepEqual(searchDestinations("outfit recommendations"), [modules.recommendations]);
  assert.deepEqual(searchDestinations("https://example.com"), []);
  assert.deepEqual(searchDestinations(""), destinations);
});
