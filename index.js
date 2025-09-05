const fs = require("fs");

// ---- Step 1: Read JSON file ----
const rawData = fs.readFileSync("DataSet1.json", "utf8");
const jsonData = JSON.parse(rawData);

// Extract n and k
const { n, k } = jsonData.keys;
const m = k - 1; // degree of polynomial

// ---- Step 2: Convert values to decimal ----
function convertValue(base, value) {
  return parseInt(value, parseInt(base, 10));
}

const points = [];
for (let key in jsonData) {
  if (key !== "keys") {
    const base = jsonData[key].base;
    const value = jsonData[key].value;
    const x = parseInt(key, 10);
    const y = convertValue(base, value);
    points.push([x, y]);
  }
}

// ---- Step 3: Use first k points to solve polynomial ----
// For quadratic (k=3): system of 3 equations in a,b,c
function solveQuadratic([p1, p2, p3]) {
  const [[x1, y1], [x2, y2], [x3, y3]] = [p1, p2, p3];
  // Solve system using Cramer's Rule or elimination
  // Equation form: a*x^2 + b*x + c = y
  const A = [
    [x1 ** 2, x1, 1],
    [x2 ** 2, x2, 1],
    [x3 ** 2, x3, 1],
  ];
  const B = [y1, y2, y3];

  // Simple Gaussian elimination
  function gaussian(A, B) {
    const n = B.length;
    for (let i = 0; i < n; i++) {
      // Pivot
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) maxRow = k;
      }
      [A[i], A[maxRow]] = [A[maxRow], A[i]];
      [B[i], B[maxRow]] = [B[maxRow], B[i]];

      // Eliminate
      for (let k = i + 1; k < n; k++) {
        const factor = A[k][i] / A[i][i];
        for (let j = i; j < n; j++) A[k][j] -= factor * A[i][j];
        B[k] -= factor * B[i];
      }
    }

    // Back substitution
    const x = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let sum = 0;
      for (let j = i + 1; j < n; j++) sum += A[i][j] * x[j];
      x[i] = (B[i] - sum) / A[i][i];
    }
    return x;
  }

  const [a, b, c] = gaussian(A, B);
  return { a, b, c };
}

// ---- Step 4: Build polynomial ----
const { a, b, c } = solveQuadratic(points.slice(0, k));
console.log(`Polynomial: P(x) = ${Math.floor(a)}x^2 + ${Math.floor(b)}x + ${Math.floor(c)}`);
console.log(`\n🔑 Secret (constant term) = ${Math.floor(c)}`);

// ---- Step 5: Verify all points ----
const correct = [];
const incorrect = [];

for (const [x, y] of points) {
  const predicted = a * x ** 2 + b * x + c;
  if (Math.abs(predicted - y) < 1e-9) {
    correct.push({ x, given: y, predicted });
  } else {
    incorrect.push({ x, given: y, predicted });
  }
}

console.log("\n✅ Correct entries:");
console.table(correct);

console.log("\n❌ Incorrect entries:");
console.table(incorrect);
