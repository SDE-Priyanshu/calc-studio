const NUMBER_PATTERN = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/;
const OPERATOR_VALUES = new Set(["+", "-", "−", "*", "×", "/", "÷", "%", "(", ")"]);

export class CalculatorError extends Error {
  constructor(message, code = "invalid-expression") {
    super(message);
    this.name = "CalculatorError";
    this.code = code;
  }
}

function tokenize(expression) {
  const tokens = [];
  let position = 0;

  while (position < expression.length) {
    if (/\s/.test(expression[position] ?? "")) {
      position += 1;
      continue;
    }

    const remaining = expression.slice(position);
    const numberMatch = NUMBER_PATTERN.exec(remaining);
    if (numberMatch) {
      const value = Number(numberMatch[0]);
      if (!Number.isFinite(value)) {
        throw new CalculatorError("That number is too large to calculate.", "out-of-range");
      }
      tokens.push({ type: "number", value });
      position += numberMatch[0].length;
      continue;
    }

    const symbol = expression[position];
    if (symbol && OPERATOR_VALUES.has(symbol)) {
      tokens.push({ type: "operator", value: symbol });
      position += 1;
      continue;
    }

    throw new CalculatorError("That expression contains an unsupported character.", "invalid-expression");
  }

  return tokens;
}

/** Safely evaluates arithmetic using a small recursive-descent parser (never eval). */
export function evaluateExpression(source) {
  if (typeof source !== "string" || source.trim() === "") {
    throw new CalculatorError("Enter an expression first.", "empty-expression");
  }
  if (source.length > 256) {
    throw new CalculatorError("That expression is too long to calculate.", "expression-too-long");
  }

  const tokens = tokenize(source.replaceAll("×", "*").replaceAll("÷", "/").replaceAll("−", "-"));
  if (tokens.length > 128) {
    throw new CalculatorError("That expression is too long to calculate.", "expression-too-long");
  }

  let position = 0;
  const current = () => tokens[position];
  const currentOperator = () => {
    const token = current();
    return token?.type === "operator" ? token.value : null;
  };
  const consume = () => {
    const token = current();
    position += 1;
    return token;
  };

  function parsePrimary() {
    const token = current();
    if (!token) {
      throw new CalculatorError("Complete the expression first.", "incomplete-expression");
    }

    if (token.type === "number") {
      consume();
      return { value: token.value, isPercent: false };
    }

    if (currentOperator() === "(") {
      consume();
      const result = parseExpression();
      if (currentOperator() !== ")") {
        throw new CalculatorError("Add a closing parenthesis to finish the expression.", "incomplete-expression");
      }
      consume();
      return result;
    }

    throw new CalculatorError("Add a number to complete the expression.", "incomplete-expression");
  }

  function parseUnary() {
    let sign = 1;
    while (currentOperator() === "+" || currentOperator() === "-") {
      if (consume()?.value === "-") sign *= -1;
    }

    const primary = parsePrimary();
    let value = sign * primary.value;
    let isPercent = primary.isPercent;

    if (currentOperator() === "%") {
      consume();
      value /= 100;
      isPercent = true;
    }

    return { value, isPercent };
  }

  function parseTerm() {
    let left = parseUnary();

    while (currentOperator() === "*" || currentOperator() === "/") {
      const operator = consume()?.value;
      const right = parseUnary();

      if (operator === "/" && right.value === 0) {
        throw new CalculatorError("Cannot divide by zero.", "division-by-zero");
      }

      const value = operator === "*" ? left.value * right.value : left.value / right.value;
      if (!Number.isFinite(value)) {
        throw new CalculatorError("That result is outside the calculator's range.", "out-of-range");
      }
      left = { value, isPercent: false };
    }

    return left;
  }

  function parseExpression() {
    let left = parseTerm();

    while (currentOperator() === "+" || currentOperator() === "-") {
      const operator = consume()?.value;
      const right = parseTerm();
      // For +/−, a trailing percent is relative to the value on its left.
      const amount = right.isPercent ? left.value * right.value : right.value;
      const value = operator === "+" ? left.value + amount : left.value - amount;
      if (!Number.isFinite(value)) {
        throw new CalculatorError("That result is outside the calculator's range.", "out-of-range");
      }
      left = { value, isPercent: false };
    }

    return left;
  }

  const result = parseExpression();
  if (position !== tokens.length) {
    throw new CalculatorError("Check the operators and numbers in your expression.", "invalid-expression");
  }
  if (!Number.isFinite(result.value)) {
    throw new CalculatorError("That result is outside the calculator's range.", "out-of-range");
  }

  return result.value;
}

/** Formats visible numbers cleanly while leaving arithmetic values unrounded internally. */
export function formatNumber(value) {
  if (!Number.isFinite(value)) return "—";
  const safeValue = Object.is(value, -0) ? 0 : value;
  return new Intl.NumberFormat("en-US", { maximumSignificantDigits: 12 }).format(safeValue);
}

/** Creates a compact, parser-safe representation for continuing a finished calculation. */
export function serializeNumber(value) {
  if (!Number.isFinite(value)) {
    throw new CalculatorError("That result cannot be reused.", "out-of-range");
  }
  if (Object.is(value, -0) || value === 0) return "0";
  return Number(value.toPrecision(14)).toString();
}
