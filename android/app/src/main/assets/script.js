const expressionEl = document.querySelector("#expression");
const resultEl = document.querySelector("#result");
const keys = document.querySelector(".keys");
const historyButton = document.querySelector("#history-button");
const historyPanel = document.querySelector("#history-panel");
const closeHistoryButton = document.querySelector("#close-history");
const historyList = document.querySelector("#history-list");
const clearHistoryButton = document.querySelector("#clear-history");

let displayValue = "0";
let storedValue = null;
let pendingOperator = null;
let waitingForOperand = false;
let expression = "";
let expressionTokens = [];
let history = [];

try {
  history = JSON.parse(localStorage.getItem("calculator-history") || "[]");
} catch {
  history = [];
}

function provideHapticFeedback() {
  if ("vibrate" in navigator) {
    navigator.vibrate(12);
  }
}

const operatorSymbols = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  return Number.parseFloat(value.toPrecision(12)).toString();
}

function updateDisplay() {
  resultEl.textContent = displayValue;
  expressionEl.textContent = expression || " ";
  expressionEl.classList.toggle("empty", !expression);

  const textLength = displayValue.length;
  let size = 72;
  if (textLength > 8) size = 54;
  if (textLength > 10) size = 46;
  if (textLength > 12) size = 38;
  if (textLength > 15) size = 32;
  resultEl.style.fontSize = `${size}px`;

  requestAnimationFrame(() => {
    expressionEl.scrollLeft = expressionEl.scrollWidth;
    resultEl.scrollLeft = resultEl.scrollWidth;
  });
}

function inputNumber(value) {
  if (displayValue === "Error" || waitingForOperand) {
    displayValue = value;
    if (!pendingOperator && !storedValue) expression = "";
    waitingForOperand = false;
  } else {
    displayValue = displayValue === "0" ? value : displayValue + value;
  }
  updateDisplay();
}

function inputDecimal() {
  if (displayValue === "Error" || waitingForOperand) {
    displayValue = "0.";
    waitingForOperand = false;
  } else if (!displayValue.includes(".")) {
    displayValue += ".";
  }
  updateDisplay();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? NaN : left / right;
    default: return right;
  }
}

function evaluateExpression(tokens) {
  let index = 0;

  function readNumber() {
    if (index >= tokens.length) return NaN;
    const value = Number(tokens[index]);
    index += 1;
    return value;
  }

  function readTerm() {
    let value = readNumber();
    while (index < tokens.length && (tokens[index] === "*" || tokens[index] === "/")) {
      const operator = tokens[index];
      index += 1;
      const right = readNumber();
      value = calculate(value, right, operator);
    }
    return value;
  }

  let value = readTerm();
  while (index < tokens.length && (tokens[index] === "+" || tokens[index] === "-")) {
    const operator = tokens[index];
    index += 1;
    const right = readTerm();
    value = calculate(value, right, operator);
  }
  return value;
}

function chooseOperator(nextOperator) {
  if (displayValue === "Error") return;

  if (waitingForOperand && expressionTokens.length > 0) {
    if (["+", "-", "*", "/"].includes(expressionTokens[expressionTokens.length - 1])) {
      expressionTokens[expressionTokens.length - 1] = nextOperator;
    } else {
      expressionTokens.push(nextOperator);
    }
  } else {
    expressionTokens.push(displayValue);
    expressionTokens.push(nextOperator);
  }

  pendingOperator = nextOperator;
  waitingForOperand = true;
  expression = expressionTokens
    .map((token) => operatorSymbols[token] || token)
    .join(" ");

  document.querySelectorAll(".key-operator").forEach((button) => {
    button.classList.toggle("active", button.dataset.value === nextOperator);
  });
  updateDisplay();
}

function equals() {
  if (expressionTokens.length < 2) return;

  if (!waitingForOperand) {
    expressionTokens.push(displayValue);
  } else if (expressionTokens.length > 1) {
    expressionTokens = expressionTokens.slice(0, -1);
  }

  const fullExpression = expressionTokens
    .map((token) => operatorSymbols[token] || token)
    .join(" ");
  const result = evaluateExpression(expressionTokens);
  expression = `${fullExpression} =`;
  displayValue = formatNumber(result);
  expressionTokens = [];
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = true;

  document.querySelectorAll(".key-operator").forEach((button) => button.classList.remove("active"));
  addHistory(expression, displayValue);
  updateDisplay();
}

function addHistory(calculationExpression, calculationResult) {
  if (calculationResult === "Error") return;
  history.unshift({ expression: calculationExpression, result: calculationResult });
  history = history.slice(0, 50);
  try {
    localStorage.setItem("calculator-history", JSON.stringify(history));
  } catch {}
  renderHistory();
}

function renderHistory() {
  historyList.replaceChildren();
  if (history.length === 0) {
    const empty = document.createElement("div");
    empty.className = "history-empty";
    empty.textContent = "No calculations yet";
    historyList.appendChild(empty);
    return;
  }

  history.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "history-item";

    const expressionText = document.createElement("span");
    expressionText.textContent = item.expression;
    button.append(expressionText, document.createTextNode(item.result));
    button.addEventListener("click", () => {
      displayValue = item.result;
      expression = item.expression;
      storedValue = null;
      pendingOperator = null;
      waitingForOperand = true;
      historyPanel.hidden = true;
      updateDisplay();
    });
    historyList.appendChild(button);
  });
}

function clear() {
  displayValue = "0";
  storedValue = null;
  pendingOperator = null;
  waitingForOperand = false;
  expression = "";
  expressionTokens = [];
  document.querySelectorAll(".key-operator").forEach((button) => button.classList.remove("active"));
  updateDisplay();
}

function deleteLastDigit() {
  if (displayValue === "Error") {
    clear();
    return;
  }

  if (pendingOperator && waitingForOperand) return;

  if (waitingForOperand) {
    storedValue = null;
    pendingOperator = null;
    waitingForOperand = false;
    expression = "";
    expressionTokens = [];
  }

  if (displayValue.length <= 1 || (displayValue.startsWith("-") && displayValue.length === 2)) {
    displayValue = "0";
  } else {
    displayValue = displayValue.slice(0, -1);
  }
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  provideHapticFeedback();

  const { action, value } = button.dataset;
  if (action === "number") inputNumber(value);
  if (action === "decimal") inputDecimal();
  if (action === "operator") chooseOperator(value);
  if (action === "equals") equals();
  if (action === "clear") clear();
  if (action === "backspace") deleteLastDigit();
  if (action === "toggle-sign") {
    if (displayValue !== "0" && displayValue !== "Error") {
      displayValue = displayValue.startsWith("-") ? displayValue.slice(1) : `-${displayValue}`;
      updateDisplay();
    }
  }
  if (action === "percent") {
    if (displayValue !== "Error") {
      displayValue = formatNumber(Number(displayValue) / 100);
      updateDisplay();
    }
  }
});

window.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  if (event.key === ".") inputDecimal();
  if (["+", "-", "*", "/"].includes(event.key)) chooseOperator(event.key);
  if (event.key === "Enter" || event.key === "=") equals();
  if (event.key === "Escape" || event.key === "c") clear();
  if (event.key === "Backspace") deleteLastDigit();
});

document.addEventListener("contextmenu", (event) => {
  if (event.target.closest(".key")) {
    event.preventDefault();
  }
});

historyButton.addEventListener("click", () => {
  renderHistory();
  historyPanel.hidden = false;
  provideHapticFeedback();
});

closeHistoryButton.addEventListener("click", () => {
  historyPanel.hidden = true;
  provideHapticFeedback();
});

clearHistoryButton.addEventListener("click", () => {
  history = [];
  try {
    localStorage.removeItem("calculator-history");
  } catch {}
  renderHistory();
  provideHapticFeedback();
});

renderHistory();

clear();
