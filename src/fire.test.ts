import assert from "node:assert/strict";
import { test } from "node:test";
import { colorFor, costOfLiving, countries, fireNumber, rank } from "./fire.ts";

const nyc = { country: "X", code: "XX", colRent: 100 } as (typeof countries)[number];

test("index 100 means you pay exactly the NYC number", () => {
  assert.equal(costOfLiving(nyc, 4600), 4600 * 12);
  assert.equal(costOfLiving({ ...nyc, colRent: 50 }, 4600), 2300 * 12);
});

test("4% rule: the FIRE number is 25x yearly spend", () => {
  assert.equal(fireNumber(40_000, 0.04), 1_000_000);
  assert.equal(fireNumber(40_000, 0.05), 800_000);
});

test("ratio crosses 1 exactly at the FIRE number", () => {
  const [cheapest] = rank(0, 0.04, 4600);
  const exact = rank(cheapest.target, 0.04, 4600)[0];
  assert.equal(exact.ratio, 1);
  assert.equal(colorFor(exact.ratio), "#16a34a");
  assert.equal(colorFor(rank(cheapest.target - 1, 0.04, 4600)[0].ratio) === "#16a34a", false);
});

test("dataset is usable: unique ISO codes, sane indices", () => {
  assert.ok(countries.length > 140);
  assert.equal(new Set(countries.map((c) => c.code)).size, countries.length);
  assert.ok(countries.every((c) => /^[A-Z]{2}$/.test(c.code) && c.colRent > 0));
});
