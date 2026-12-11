"use strict";

const display = document.getElementById("display");
const history = document.getElementById("history");
let expression = "";
let justCalculated = false;

function updateDisplay() {
  display.textContent = expression || "0";
}

function addToDisplay(value) {
  const isOperator = ["+", "-", "*", "/"].includes(value);
  if (justCalculated && !isOperator) expression = "";
  justCalculated = false;

  if (isOperator) {
    if (!expression && value !== "-") return;
    if (/[+*/-]$/.test(expression)) expression = expression.slice(0, -1);
  } else if (value === ".") {
    const currentNumber = expression.split(/[+*/-]/).pop();
    if (currentNumber.includes(".")) return;
    if (!currentNumber) expression += "0";
  }
  expression += value;
  updateDisplay();
}

function clearDisplay() {
  expression = "";
  history.textContent = "";
  justCalculated = false;
  updateDisplay();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  updateDisplay();
}

// Parse only arithmetic tokens; never execute user input as JavaScript.
function evaluateExpression(source) {
  const tokens = source.match(/\d*\.?\d+|[()+\-*/]/g);
  if (!tokens || tokens.join("") !== source.replace(/\s+/g, "")) {
    throw new Error("Invalid expression");
  }
  let position = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position++];
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position++];
      const right = parseFactor();
      if (operator === "/" && right === 0) throw new Error("Division by zero");
      value = operator === "*" ? value * right : value / right;
    }
    return value;
  }

  function parseFactor() {
    if (tokens[position] === "+") { position++; return parseFactor(); }
    if (tokens[position] === "-") { position++; return -parseFactor(); }
    if (tokens[position] === "(") {
      position++;
      const value = parseExpression();
      if (tokens[position++] !== ")") throw new Error("Missing closing parenthesis");
      return value;
    }
    const token = tokens[position++];
    if (!token || !/^\d*\.?\d+$/.test(token)) throw new Error("Invalid number");
    return Number(token);
  }

  const result = parseExpression();
  if (position !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid result");
  return result;
}

function calculate() {
  if (!expression) return;
  try {
    const original = expression;
    const result = evaluateExpression(expression);
    history.textContent = `${original.replace(/\*/g, "×").replace(/\//g, "÷")} =`;
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;
    updateDisplay();
  } catch {
    display.textContent = "Error";
    expression = "";
    justCalculated = false;
  }
}

function percentage() {
  if (!expression) return;
  try {
    expression = String(evaluateExpression(expression) / 100);
    justCalculated = false;
    updateDisplay();
  } catch {
    display.textContent = "Error";
    expression = "";
  }
}

document.addEventListener("keydown", event => {
  const key = event.key;
  if (/^[0-9.]$/.test(key) || ["+", "-", "*", "/"].includes(key)) {
    event.preventDefault();
    addToDisplay(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
  } else if (key === "Escape") {
    clearDisplay();
  } else if (key === "%") {
    percentage();
  } else if (key === "(" || key === ")") {
    addToDisplay(key);
  }
});

window.addToDisplay = addToDisplay;
window.clearDisplay = clearDisplay;
window.deleteLast = deleteLast;
window.percentage = percentage;
window.calculate = calculate;
