import { CalculatorError, evaluateExpression, formatNumber, serializeNumber } from "./calculator-engine.js";

const HISTORY_KEY = "calc-history-v1";
const THEME_KEY = "calc-theme-v1";
const MAX_HISTORY = 10;
const OPERATOR_CHARACTERS = new Set(["+", "−", "×", "÷", "*", "/"]);

const expressionDisplay = document.querySelector("#expression-display");
const resultDisplay = document.querySelector("#result-display");
const statusLabel = document.querySelector("#status-label");
const historyPanel = document.querySelector("#history-panel");
const historyList = document.querySelector("#history-list");
const emptyState = document.querySelector("#empty-state");
const historyCount = document.querySelector("#history-count");
const historyToggle = document.querySelector("#history-toggle");
const clearHistoryButton = document.querySelector("#clear-history");
const themeToggle = document.querySelector("#theme-toggle");

const state = {
  expression: "",
  isCalculated: false,
  lastExpression: "",
  lastResult: null,
  error: null,
  history: [],
};

function getStoredValue(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function storeValue(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The calculator remains usable when browser storage is unavailable.
  }
}

function loadHistory() {
  try {
    const stored = getStoredValue(HISTORY_KEY);
    const records = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(records)) return [];
    return records
      .filter((record) =>
        record &&
        typeof record.expression === "string" &&
        Number.isFinite(record.result) &&
        Number.isFinite(record.timestamp),
      )
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

function formatExpression(expression) {
  return expression.replace(/([+\-−×÷*/])/g, " $1 ").replace(/\s+/g, " ").trim();
}

function setError(message) {
  state.error = message;
  state.isCalculated = false;
  state.lastExpression = "";
  state.lastResult = null;
}

function render() {
  const expression = state.isCalculated ? state.lastExpression : state.expression;
  expressionDisplay.textContent = formatExpression(expression || "0");
  resultDisplay.classList.remove("is-error");

  if (state.error) {
    statusLabel.textContent = "CHECK YOUR EXPRESSION";
    resultDisplay.textContent = state.error;
    resultDisplay.classList.add("is-error");
    return;
  }

  if (state.isCalculated && state.lastResult !== null) {
    statusLabel.textContent = "CALCULATION COMPLETE";
    resultDisplay.textContent = formatNumber(state.lastResult);
    return;
  }

  if (!state.expression) {
    statusLabel.textContent = "READY WHEN YOU ARE";
    resultDisplay.textContent = "0";
    return;
  }

  try {
    statusLabel.textContent = "LIVE PREVIEW";
    resultDisplay.textContent = formatNumber(evaluateExpression(state.expression));
  } catch (error) {
    if (error instanceof CalculatorError && error.code === "division-by-zero") {
      statusLabel.textContent = "CHECK YOUR EXPRESSION";
      resultDisplay.textContent = error.message;
      resultDisplay.classList.add("is-error");
    } else {
      statusLabel.textContent = "LIVE PREVIEW";
      resultDisplay.textContent = "—";
    }
  }
}

function renderHistory() {
  const items = state.history.map((record, index) => {
    const item = document.createElement("li");
    item.className = "history-item";

    const button = document.createElement("button");
    button.className = "history-item-button";
    button.type = "button";
    button.dataset.historyIndex = String(index);
    button.setAttribute("aria-label", `Use ${formatNumber(record.result)} from ${record.expression}`);

    const copy = document.createElement("span");
    copy.className = "history-item-copy";
    const formula = document.createElement("span");
    formula.className = "history-expression";
    formula.textContent = formatExpression(record.expression);
    const time = document.createElement("span");
    time.className = "history-time";
    time.textContent = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(record.timestamp));
    copy.append(formula, time);

    const result = document.createElement("span");
    result.className = "history-result";
    result.textContent = formatNumber(record.result);
    button.append(copy, result);
    item.append(button);
    return item;
  });

  historyList.replaceChildren(...items);
  historyCount.textContent = String(state.history.length);
  clearHistoryButton.disabled = state.history.length === 0;
  emptyState.hidden = state.history.length !== 0;
}

function saveHistory(expression, result) {
  state.history.unshift({ expression, result, timestamp: Date.now() });
  state.history = state.history.slice(0, MAX_HISTORY);
  storeValue(HISTORY_KEY, JSON.stringify(state.history));
  renderHistory();
}

function clearErrorForNewInput() {
  if (!state.error) return;
  state.expression = "";
  state.isCalculated = false;
  state.lastExpression = "";
  state.lastResult = null;
  state.error = null;
}

function startFreshExpression() {
  state.expression = "";
  state.isCalculated = false;
  state.lastExpression = "";
  state.lastResult = null;
  state.error = null;
}

function appendDigit(digit) {
  clearErrorForNewInput();
  if (state.isCalculated) startFreshExpression();
  if (state.expression.endsWith("%")) state.expression += "×";
  state.expression += digit;
  render();
}

function inputDecimal() {
  clearErrorForNewInput();
  if (state.isCalculated) startFreshExpression();
  if (!state.expression || OPERATOR_CHARACTERS.has(state.expression.at(-1) ?? "")) {
    state.expression += "0.";
    render();
    return;
  }
  if (state.expression.endsWith("%")) return;

  const splitAt = Math.max(
    state.expression.lastIndexOf("+"),
    state.expression.lastIndexOf("−"),
    state.expression.lastIndexOf("×"),
    state.expression.lastIndexOf("÷"),
    state.expression.lastIndexOf("*"),
    state.expression.lastIndexOf("/"),
  );
  const currentEntry = state.expression.slice(splitAt + 1);
  if (!currentEntry.includes(".")) state.expression += ".";
  render();
}

function inputOperator(operator) {
  clearErrorForNewInput();
  if (state.isCalculated && state.lastResult !== null) {
    state.expression = serializeNumber(state.lastResult);
    state.isCalculated = false;
    state.lastExpression = "";
  }

  if (!state.expression) {
    if (operator === "−") state.expression = "−";
    render();
    return;
  }

  const lastCharacter = state.expression.at(-1) ?? "";
  if (OPERATOR_CHARACTERS.has(lastCharacter)) {
    const trailingUnaryMinus = lastCharacter === "−" &&
      (state.expression.length === 1 || OPERATOR_CHARACTERS.has(state.expression.at(-2) ?? ""));
    if (trailingUnaryMinus) {
      if (operator === "−") return;
      if (state.expression.length === 1) return;
      state.expression = `${state.expression.slice(0, -2)}${operator}`;
    } else if (operator === "−") {
      state.expression += operator;
    } else {
      state.expression = `${state.expression.slice(0, -1)}${operator}`;
    }
  } else {
    state.expression += operator;
  }
  render();
}

function inputPercent() {
  clearErrorForNewInput();
  if (state.isCalculated && state.lastResult !== null) {
    state.expression = serializeNumber(state.lastResult);
    state.isCalculated = false;
    state.lastExpression = "";
  }
  const lastCharacter = state.expression.at(-1) ?? "";
  if ((/[\d]/.test(lastCharacter) || lastCharacter === ".") && lastCharacter !== "%") {
    state.expression += "%";
    render();
  }
}

function toggleSign() {
  clearErrorForNewInput();
  if (state.isCalculated && state.lastResult !== null) {
    state.lastResult *= -1;
    state.expression = serializeNumber(state.lastResult);
    state.isCalculated = false;
    state.lastExpression = "";
    render();
    return;
  }

  const numberMatch = /(?:\d+(?:\.\d*)?|\.\d+)%?$/.exec(state.expression);
  if (!numberMatch) {
    if (!state.expression) {
      state.expression = "−";
    } else if (OPERATOR_CHARACTERS.has(state.expression.at(-1) ?? "")) {
      const lastCharacter = state.expression.at(-1);
      const isUnaryMinus = lastCharacter === "−" &&
        (state.expression.length === 1 || OPERATOR_CHARACTERS.has(state.expression.at(-2) ?? ""));
      if (!isUnaryMinus) state.expression += "−";
    }
    render();
    return;
  }

  const numberStart = numberMatch.index;
  const previous = state.expression[numberStart - 1];
  const beforePrevious = state.expression[numberStart - 2];
  const hasUnaryMinus = previous === "−" &&
    (numberStart - 1 === 0 || OPERATOR_CHARACTERS.has(beforePrevious ?? ""));
  if (hasUnaryMinus) {
    state.expression = `${state.expression.slice(0, numberStart - 1)}${state.expression.slice(numberStart)}`;
  } else {
    state.expression = `${state.expression.slice(0, numberStart)}−${state.expression.slice(numberStart)}`;
  }
  render();
}

function deleteLastCharacter() {
  if (state.error) state.error = null;
  if (state.isCalculated && state.lastResult !== null) {
    state.expression = serializeNumber(state.lastResult);
    state.isCalculated = false;
    state.lastExpression = "";
  }
  state.expression = state.expression.slice(0, -1);
  state.lastResult = null;
  render();
}

function clearCalculator() {
  startFreshExpression();
  render();
}

function calculate() {
  if (state.isCalculated || !state.expression) return;
  try {
    const result = evaluateExpression(state.expression);
    const originalExpression = state.expression;
    saveHistory(originalExpression, result);
    state.lastExpression = originalExpression;
    state.lastResult = result;
    state.expression = serializeNumber(result);
    state.isCalculated = true;
    state.error = null;
  } catch (error) {
    setError(error instanceof Error ? error.message : "That expression could not be calculated.");
  }
  render();
}

function useHistoryResult(index) {
  const record = state.history[index];
  if (!record) return;
  state.expression = serializeNumber(record.result);
  state.lastExpression = record.expression;
  state.lastResult = record.result;
  state.isCalculated = true;
  state.error = null;
  render();
  if (window.matchMedia("(max-width: 860px)").matches) {
    historyPanel.hidden = true;
    historyToggle.setAttribute("aria-expanded", "false");
  }
}

function setTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  const isLight = theme === "light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
  if (persist) storeValue(THEME_KEY, theme);
}

function initializeTheme() {
  const storedTheme = getStoredValue(THEME_KEY);
  setTheme(storedTheme === "light" ? "light" : "dark", false);
}

function initializeHistoryPanel() {
  const compactLayout = window.matchMedia("(max-width: 860px)");
  const syncPanel = (isCompact) => {
    historyPanel.hidden = isCompact;
    historyToggle.setAttribute("aria-expanded", String(!isCompact));
  };
  syncPanel(compactLayout.matches);
  compactLayout.addEventListener("change", (event) => syncPanel(event.matches));
}

function handleButtonClick(event) {
  const button = event.target instanceof Element ? event.target.closest("button[data-action]") : null;
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;
  if (action === "digit" && value) appendDigit(value);
  else if (action === "operator" && value) inputOperator(value);
  else if (action === "decimal") inputDecimal();
  else if (action === "percent") inputPercent();
  else if (action === "sign") toggleSign();
  else if (action === "delete") deleteLastCharacter();
  else if (action === "clear") clearCalculator();
  else if (action === "equals") calculate();
}

function handleKeyboard(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;

  const key = event.key;
  if (/^\d$/.test(key)) appendDigit(key);
  else if (key === ".") inputDecimal();
  else if (key === "+") inputOperator("+");
  else if (key === "-") inputOperator("−");
  else if (key === "*") inputOperator("×");
  else if (key === "/") inputOperator("÷");
  else if (key === "%") inputPercent();
  else if (key === "Enter" || key === "=") calculate();
  else if (key === "Backspace") deleteLastCharacter();
  else if (key === "Escape" || key === "Delete") clearCalculator();
  else return;
  event.preventDefault();
}

document.querySelector(".keypad")?.addEventListener("click", handleButtonClick);
document.addEventListener("keydown", handleKeyboard);
historyToggle.addEventListener("click", () => {
  historyPanel.hidden = !historyPanel.hidden;
  historyToggle.setAttribute("aria-expanded", String(!historyPanel.hidden));
});
historyList.addEventListener("click", (event) => {
  const button = event.target instanceof Element ? event.target.closest("button[data-history-index]") : null;
  if (button) useHistoryResult(Number(button.dataset.historyIndex));
});
clearHistoryButton.addEventListener("click", () => {
  state.history = [];
  storeValue(HISTORY_KEY, "[]");
  renderHistory();
});
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
});

initializeTheme();
initializeHistoryPanel();
state.history = loadHistory();
renderHistory();
render();
document.documentElement.dataset.calculatorReady = "true";
