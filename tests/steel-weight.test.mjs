import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateSteelWeight, dimensionInUnit, parseDimension, STEEL_SHAPES, weightUnits,
} from "../src/pages/steelWeightMath.mjs";

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) <= 1e-12 * Math.abs(expected),
    `${actual} differs from ${expected}`);
}

test("whole, decimal, fraction, mixed and marked dimensions", () => {
  for (const [text, inches] of [
    ["12", 12], ["24", 24], ["120", 120], ["0.375", 0.375], ["12.75", 12.75], ["2.125", 2.125],
    ["1/8", .125], ["3/16", .1875], ["3/8", .375], ["1/2", .5], ["5/8", .625], ["3/4", .75],
    ["1 1/2", 1.5], ["2 3/8", 2.375], ["12 3/4", 12.75],
    [`10' 6"`, 126], [`12' 3 1/2"`, 147.5], ["10′ 6″", 126],
  ]) close(parseDimension(text, "in"), inches * .0254);
});

test("conversion preserves physical dimensions and distinguishes ton units", () => {
  close(parseDimension("25.4", "mm"), parseDimension("1", "in"));
  close(parseDimension("1", "m"), parseDimension("1000", "mm"));
  close(parseDimension("1", "m"), parseDimension("100", "cm"));
  const original = parseDimension("2 3/8", "in");
  close(parseDimension(dimensionInUnit(original, "mm"), "mm"), original);
  assert.deepEqual(weightUnits(2000 * .45359237, "imperial"), [[2000, "lb"], [1, "US short tons"]]);
  assert.deepEqual(weightUnits(1000, "metric"), [[1000, "kg"], [1, "metric tonnes"]]);
});

const referenceAreasIn2 = {
  plate: 6 * .375,
  flat: 6 * .375,
  round: Math.PI * 2 ** 2,
  pipe: Math.PI * (2 ** 2 - 1.625 ** 2),
  hss_square: 6 ** 2 - 5.25 ** 2,
  hss_rect: 6 * 4 - 5.25 * 3.25,
  angle: 6 * .375 + (4 - .375) * .375,
};
const inches = { length: 126, width: 6, height: 4, diameter: 4, thickness: .375 };

for (const [shape, { label, fields }] of Object.entries(STEEL_SHAPES)) {
  test(label + " matches independent geometric reference in both unit systems", () => {
    const imperial = Object.fromEntries(fields.map(field => [
      field, field === "length" ? parseDimension(`10' 6"`, "ft") : parseDimension(String(inches[field]), "in"),
    ]));
    const metric = Object.fromEntries(fields.map(field => [
      field, parseDimension(String(inches[field] * 25.4), "mm"),
    ]));
    const referenceKg = referenceAreasIn2[shape] * 126 * .0254 ** 3 * 7850;
    for (const dims of [imperial, metric]) {
      const result = calculateSteelWeight(shape, dims, "3");
      assert.deepEqual(result.errors, {});
      close(result.pieceKg, referenceKg);
      close(result.totalKg, 3 * referenceKg);
      assert.equal(result.quantity, 3);
    }
    for (const field of fields) {
      for (const invalid of [null, 0, -1, Infinity]) {
        assert.ok(calculateSteelWeight(shape, { ...imperial, [field]: invalid }, "3").errors[field]);
      }
    }
    for (const invalid of ["", "0", "2.5", "-1", "1e2", "1/2", "9007199254740992"]) {
      assert.ok(calculateSteelWeight(shape, imperial, invalid).errors.quantity);
    }
  });
}

test("invalid dimension strings are rejected without partial parsing", () => {
  for (const invalid of [
    "", "0", "-1", "NaN", "Infinity", "1/0", "0/0", "1 3/2", "1/", "1.2.3",
    "2abc", "1e3", "1,000", `10' 12"`, `10' -2"`, "1'6", `10' 2/0"`,
  ]) assert.equal(parseDimension(invalid, "in"), null, invalid);
  assert.equal(parseDimension(`1' 6"`, "mm"), null);
});

test("wall and leg limits reject equality and values beyond the boundary", () => {
  for (const shape of ["pipe", "hss_square", "hss_rect", "angle"]) {
    const limit = shape === "angle" ? 2 : 1;
    for (const thickness of [limit, limit * 1.5]) {
      const dims = { length: 1, width: 2, height: 2, diameter: 2, thickness };
      assert.ok(calculateSteelWeight(shape, dims, "1").errors.thickness);
    }
  }
});
