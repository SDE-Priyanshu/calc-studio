import assert from "node:assert/strict";
import test from "node:test";
import { CalculatorError, evaluateExpression, formatNumber, serializeNumber } from "../public/CalC/calculator-engine.js";

const closeTo = (actual, expected, tolerance = 1e-10) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be close to ${expected}`);
};

test("evaluates the four arithmetic operations and decimal input", () => {
  assert.equal(evaluateExpression("18 + 7"), 25);
  assert.equal(evaluateExpression("18 − 7"), 11);
  assert.equal(evaluateExpression("6 × 7"), 42);
  assert.equal(evaluateExpression("42 ÷ 6"), 7);
  closeTo(evaluateExpression("0.1 + 0.2"), 0.3);
});

test("uses mathematical precedence and parentheses safely", () => {
  assert.equal(evaluateExpression("2 + 3 × 4"), 14);
  assert.equal(evaluateExpression("(2 + 3) × 4"), 20);
});

test("supports relative addition percentages and ordinary percent factors", () => {
  assert.equal(evaluateExpression("50 + 10%"), 55);
  assert.equal(evaluateExpression("50 − 10%"), 45);
  assert.equal(evaluateExpression("200 × 10%"), 20);
  assert.equal(evaluateExpression("200 ÷ 10%"), 2000);
});

test("handles negative values and chained calculations", () => {
  assert.equal(evaluateExpression("−8 + 3"), -5);
  assert.equal(evaluateExpression("10 − −4"), 14);
  assert.equal(evaluateExpression("3 × 4 + 2"), 14);
});

test("reports division by zero and malformed expressions without evaluating code", () => {
  assert.throws(() => evaluateExpression("9 ÷ 0"), (error) =>
    error instanceof CalculatorError && error.code === "division-by-zero",
  );
  assert.throws(() => evaluateExpression("4 +"), (error) =>
    error instanceof CalculatorError && error.code === "incomplete-expression",
  );
  assert.throws(() => evaluateExpression("2 + alert(1)"), (error) =>
    error instanceof CalculatorError && error.code === "invalid-expression",
  );
});

test("formats display values and serializes results for another operation", () => {
  assert.equal(formatNumber(1234567), "1,234,567");
  assert.equal(formatNumber(0.1 + 0.2), "0.3");
  assert.equal(serializeNumber(0.1 + 0.2), "0.3");
});
