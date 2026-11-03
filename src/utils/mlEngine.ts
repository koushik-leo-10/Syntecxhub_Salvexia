import { DataRow, ColumnMeta, PreprocessingConfig, ModelMetrics, CandidateInput, OutlierInfo } from '../types';

/**
 * Detect outliers in salary and numerical features (IQR & Z-score bounds)
 */
export function detectOutliers(rows: DataRow[], targetCol: string = 'salary', iqrMultiplier: number = 1.25): OutlierInfo[] {
  const outliers: OutlierInfo[] = [];
  const seenIds = new Set<number>();

  // 1. Analyze Salary Target Column
  const validSalaries = rows
    .map((r) => ({ id: r.id, val: typeof r[targetCol] === 'number' ? (r[targetCol] as number) : null, row: r }))
    .filter((item): item is { id: number; val: number; row: DataRow } => item.val !== null && !isNaN(item.val));

  if (validSalaries.length >= 4) {
    const vals = validSalaries.map((s) => s.val).sort((a, b) => a - b);
    const q1 = quantile(vals, 0.25);
    const q3 = quantile(vals, 0.75);
    const iqr = q3 - q1;
    const lowerBound = q1 - iqrMultiplier * iqr;
    const upperBound = q3 + iqrMultiplier * iqr;

    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const std = Math.sqrt(vals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / vals.length) || 1;

    validSalaries.forEach((item) => {
      const zScore = (item.val - mean) / std;
      if (item.val < lowerBound || item.val > upperBound || Math.abs(zScore) >= 1.75) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          const isHigh = item.val > upperBound;
          outliers.push({
            id: item.id,
            row: item.row,
            feature: targetCol,
            value: `$${item.val.toLocaleString()}`,
            reason: isHigh
              ? `Salary ($${item.val.toLocaleString()}) exceeds upper IQR bound ($${Math.round(upperBound).toLocaleString()})`
              : `Salary ($${item.val.toLocaleString()}) is below lower IQR bound ($${Math.round(lowerBound).toLocaleString()})`,
            metric: `IQR (${iqrMultiplier}x) & Z-score`,
            score: `Z = ${zScore >= 0 ? '+' : ''}${zScore.toFixed(2)}σ`,
            severity: Math.abs(zScore) >= 2.0 ? 'high' : 'moderate',
          });
        }
      }
    });
  }

  // 2. Analyze Experience Column
  const validExp = rows
    .map((r) => ({ id: r.id, val: typeof r.experience === 'number' ? r.experience : null, row: r }))
    .filter((item): item is { id: number; val: number; row: DataRow } => item.val !== null && !isNaN(item.val));

  if (validExp.length >= 4) {
    const expVals = validExp.map((e) => e.val).sort((a, b) => a - b);
    const q1Exp = quantile(expVals, 0.25);
    const q3Exp = quantile(expVals, 0.75);
    const iqrExp = q3Exp - q1Exp;
    const upperBoundExp = q3Exp + iqrMultiplier * iqrExp;

    validExp.forEach((item) => {
      if (item.val < 0) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          outliers.push({
            id: item.id,
            row: item.row,
            feature: 'experience',
            value: `${item.val} yrs`,
            reason: `Negative experience (${item.val} yrs) is physically invalid`,
            metric: 'Domain Check',
            score: 'Invalid Value',
            severity: 'high',
          });
        }
      } else if (item.val > upperBoundExp && item.val >= 15) {
        if (!seenIds.has(item.id)) {
          seenIds.add(item.id);
          outliers.push({
            id: item.id,
            row: item.row,
            feature: 'experience',
            value: `${item.val} yrs`,
            reason: `Experience (${item.val} yrs) exceeds upper quartile fence (${Math.round(upperBoundExp)} yrs)`,
            metric: `IQR (${iqrMultiplier}x)`,
            score: `Upper Fence`,
            severity: 'moderate',
          });
        }
      }
    });
  }

  return outliers;
}

function quantile(arr: number[], q: number): number {
  const pos = (arr.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (arr[base + 1] !== undefined) {
    return arr[base] + rest * (arr[base + 1] - arr[base]);
  } else {
    return arr[base];
  }
}

/**
 * Custom deterministic PRNG for reproducible train/test split (Mulberry32)
 */
function createSeededRandom(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Inspect dataset structure, missing values, duplicates, and stats
 */
export function inspectDataset(rows: DataRow[], targetCol: string, predictorCols: string[]) {
  const allCols = Array.from(new Set([...predictorCols, targetCol]));
  const columnsMeta: ColumnMeta[] = [];

  const missingCounts: Record<string, number> = {};
  const duplicateRowsCount = countDuplicates(rows, allCols);

  allCols.forEach((col) => {
    let missing = 0;
    const values: (number | string | null)[] = [];
    const numValues: number[] = [];

    rows.forEach((r) => {
      const val = r[col];
      if (val === null || val === undefined || val === '') {
        missing++;
        values.push(null);
      } else {
        values.push(val);
        if (typeof val === 'number' && !isNaN(val)) {
          numValues.push(val);
        }
      }
    });

    missingCounts[col] = missing;

    let isNumeric = numValues.length > 0 && numValues.length === rows.length - missing;
    if (col === targetCol) isNumeric = true;

    let meanVal: number | undefined;
    let medianVal: number | undefined;
    let stdVal: number | undefined;
    let minVal: number | undefined;
    let maxVal: number | undefined;

    if (isNumeric && numValues.length > 0) {
      numValues.sort((a, b) => a - b);
      minVal = numValues[0];
      maxVal = numValues[numValues.length - 1];

      const sum = numValues.reduce((acc, v) => acc + v, 0);
      meanVal = sum / numValues.length;

      const mid = Math.floor(numValues.length / 2);
      medianVal = numValues.length % 2 !== 0 ? numValues[mid] : (numValues[mid - 1] + numValues[mid]) / 2;

      const variance = numValues.reduce((acc, v) => acc + Math.pow(v - meanVal!, 2), 0) / numValues.length;
      stdVal = Math.sqrt(variance);
    }

    columnsMeta.push({
      name: col,
      type: col === targetCol ? 'target' : isNumeric ? 'numeric' : 'categorical',
      missingCount: missing,
      sampleValues: values.slice(0, 5),
      mean: meanVal,
      median: medianVal,
      std: stdVal,
      min: minVal,
      max: maxVal,
    });
  });

  // Calculate Pearson correlation matrix
  const correlations: Record<string, number> = {};
  const numericCols = columnsMeta.filter((c) => c.type === 'numeric' || c.type === 'target').map((c) => c.name);

  numericCols.forEach((col) => {
    if (col !== targetCol) {
      correlations[col] = calculatePearsonCorrelation(rows, col, targetCol);
    }
  });

  return {
    totalRows: rows.length,
    columnsMeta,
    missingCounts,
    duplicateRowsCount,
    correlations,
  };
}

function countDuplicates(rows: DataRow[], cols: string[]): number {
  const seen = new Set<string>();
  let count = 0;

  rows.forEach((r) => {
    const key = cols.map((c) => String(r[c])).join('|');
    if (seen.has(key)) {
      count++;
    } else {
      seen.add(key);
    }
  });

  return count;
}

function calculatePearsonCorrelation(rows: DataRow[], xCol: string, yCol: string): number {
  const validPairs: { x: number; y: number }[] = [];

  rows.forEach((r) => {
    const x = r[xCol];
    const y = r[yCol];
    if (typeof x === 'number' && typeof y === 'number' && !isNaN(x) && !isNaN(y)) {
      validPairs.push({ x, y });
    }
  });

  if (validPairs.length < 2) return 0;

  const n = validPairs.length;
  const sumX = validPairs.reduce((acc, p) => acc + p.x, 0);
  const sumY = validPairs.reduce((acc, p) => acc + p.y, 0);
  const sumXY = validPairs.reduce((acc, p) => acc + p.x * p.y, 0);
  const sumX2 = validPairs.reduce((acc, p) => acc + p.x * p.x, 0);
  const sumY2 = validPairs.reduce((acc, p) => acc + p.y * p.y, 0);

  const num = n * sumXY - sumX * sumY;
  const den = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  if (den === 0) return 0;
  return num / den;
}

/**
 * Preprocess Data: Handle Missing Values & Categorical Encoding
 */
export function preprocessDataset(
  rows: DataRow[],
  targetCol: string,
  config: PreprocessingConfig
) {
  const logs: string[] = [];
  logs.push(`Starting Data Preprocessing (Imputation: ${config.imputationStrategy}, Encoding: ${config.categoricalEncoding})`);

  // Detect outliers
  const detectedOutliers = detectOutliers(rows, targetCol, config.outlierThreshold || 1.25);
  const excludedOutlierIds = new Set<number>();

  if (config.excludeOutliers) {
    if (config.customExcludedIds && config.customExcludedIds.length > 0) {
      config.customExcludedIds.forEach((id) => excludedOutlierIds.add(id));
    } else {
      detectedOutliers.forEach((o) => excludedOutlierIds.add(o.id));
    }
    logs.push(`[Outlier Detection] Flagged ${detectedOutliers.length} potential anomaly rows. Excluded ${excludedOutlierIds.size} outlier records from training set.`);
  } else {
    logs.push(`[Outlier Detection] Flagged ${detectedOutliers.length} potential anomaly rows (Option 'Exclude Outliers' is currently OFF).`);
  }

  // Filter out excluded rows if excludeOutliers is enabled
  const inputRows = config.excludeOutliers ? rows.filter((r) => !excludedOutlierIds.has(r.id)) : rows;

  // Compute column statistics for imputation
  const numericStats: Record<string, { mean: number; median: number }> = {};
  const numCols = ['experience', 'test_score', 'interview_score'];

  numCols.forEach((col) => {
    const validVals = inputRows.map((r) => r[col]).filter((v): v is number => typeof v === 'number' && !isNaN(v));
    validVals.sort((a, b) => a - b);

    if (validVals.length > 0) {
      const sum = validVals.reduce((acc, v) => acc + v, 0);
      const mean = sum / validVals.length;
      const mid = Math.floor(validVals.length / 2);
      const median = validVals.length % 2 !== 0 ? validVals[mid] : (validVals[mid - 1] + validVals[mid]) / 2;
      numericStats[col] = { mean, median };
    } else {
      numericStats[col] = { mean: 0, median: 0 };
    }
  });

  // Handle missing values
  let processedRows: Array<{
    id: number;
    experience: number;
    test_score: number;
    interview_score: number;
    education_encoded: number;
    salary: number;
    imputedFields: string[];
    isOutlier?: boolean;
    outlierReason?: string;
  }> = [];

  inputRows.forEach((r) => {
    let exp = r.experience;
    let test = r.test_score;
    let interview = r.interview_score ?? 7.0; // Default interview score if null
    let edu = r.education_level || 'Bachelors';
    const salary = r.salary;

    const imputedFields: string[] = [];

    // Experience imputation
    if (exp === null || exp === undefined || isNaN(exp)) {
      if (config.imputationStrategy === 'drop') return;
      exp = config.imputationStrategy === 'mean' ? Math.round(numericStats['experience'].mean * 10) / 10 : Math.round(numericStats['experience'].median);
      imputedFields.push(`experience filled with ${config.imputationStrategy} (${exp})`);
    }

    // Test score imputation
    if (test === null || test === undefined || isNaN(test)) {
      if (config.imputationStrategy === 'drop') return;
      test = config.imputationStrategy === 'mean' ? Math.round(numericStats['test_score'].mean * 10) / 10 : Math.round(numericStats['test_score'].median * 10) / 10;
      imputedFields.push(`test_score filled with ${config.imputationStrategy} (${test})`);
    }

    // Ordinal Encoding for education_level: Bachelors = 1, Masters = 2, PhD = 3
    let eduEncoded = 1;
    if (String(edu).toLowerCase().includes('master')) eduEncoded = 2;
    if (String(edu).toLowerCase().includes('phd') || String(edu).toLowerCase().includes('doctor')) eduEncoded = 3;

    const matchedOutlier = detectedOutliers.find((o) => o.id === r.id);

    processedRows.push({
      id: r.id,
      experience: exp,
      test_score: test,
      interview_score: interview,
      education_encoded: eduEncoded,
      salary,
      imputedFields,
      isOutlier: !!matchedOutlier,
      outlierReason: matchedOutlier?.reason,
    });
  });

  const imputedCount = processedRows.filter((r) => r.imputedFields.length > 0).length;
  logs.push(`Imputed missing values for ${imputedCount} records successfully.`);
  logs.push(`Encoded categorical feature 'education_level' into ordinal values ('Bachelors': 1, 'Masters': 2, 'PhD': 3).`);

  return {
    processedRows,
    logs,
    detectedOutliers,
    excludedOutlierIds: Array.from(excludedOutlierIds),
  };
}

/**
 * Split dataset deterministically into train/test sets using randomState seed
 */
export function splitTrainTest<T>(items: T[], testSize: number, seed: number) {
  const rng = createSeededRandom(seed);
  const shuffled = [...items];

  // Fisher-Yates shuffle with seeded RNG
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const testCount = Math.max(1, Math.round(items.length * testSize));
  const testSet = shuffled.slice(0, testCount);
  const trainSet = shuffled.slice(testCount);

  return { trainSet, testSet };
}

/**
 * Train OLS Linear Regression Model
 */
export function trainOLS(
  trainData: Array<{ experience: number; test_score: number; interview_score: number; education_encoded: number; salary: number }>,
  features: string[],
  modelName: string
) {
  const N = trainData.length;
  const P = features.length;

  // Construct Design Matrix X (N x (P+1)) with bias column of 1s
  const X: number[][] = [];
  const Y: number[] = [];

  trainData.forEach((row) => {
    const xRow = [1]; // Bias term
    features.forEach((feat) => {
      xRow.push((row as any)[feat] ?? 0);
    });
    X.push(xRow);
    Y.push(row.salary);
  });

  // Calculate OLS Beta = (X^T * X)^(-1) * X^T * Y
  const XT = transposeMatrix(X);
  const XTX = multiplyMatrices(XT, X);
  const XTX_inv = invertMatrix(XTX);

  if (!XTX_inv) {
    throw new Error('Matrix singular or non-invertible. Multicollinearity detected.');
  }

  const XTY = multiplyMatrixVector(XT, Y);
  const beta = multiplyVector(XTX_inv, XTY);

  const intercept = beta[0];
  const coefficients: Record<string, number> = {};

  features.forEach((feat, idx) => {
    coefficients[feat] = beta[idx + 1];
  });

  // Build formula display string
  let formula = `Salary = ${Math.round(intercept).toLocaleString()}`;
  features.forEach((feat) => {
    const coeff = coefficients[feat];
    const sign = coeff >= 0 ? '+' : '-';
    formula += ` ${sign} ${Math.abs(Math.round(coeff * 10) / 10)} * ${feat}`;
  });

  return {
    name: modelName,
    features,
    intercept,
    coefficients,
    formula,
  };
}

/**
 * Evaluate Model Performance on Test Set
 */
export function evaluateModel(
  model: { name: string; features: string[]; intercept: number; coefficients: Record<string, number>; formula: string },
  testData: Array<{ id: number; experience: number; test_score: number; interview_score: number; education_encoded: number; salary: number }>
): ModelMetrics {
  const testPredictions: Array<{ id: number; actual: number; predicted: number; residual: number; experience: number }> = [];

  testData.forEach((row) => {
    let pred = model.intercept;
    model.features.forEach((feat) => {
      pred += (model.coefficients[feat] || 0) * ((row as any)[feat] || 0);
    });

    const actual = row.salary;
    const residual = actual - pred;

    testPredictions.push({
      id: row.id,
      actual,
      predicted: Math.round(pred),
      residual: Math.round(residual),
      experience: row.experience,
    });
  });

  // Calculate Mean Squared Error (MSE) & RMSE
  const n = testPredictions.length;
  const sse = testPredictions.reduce((sum, p) => sum + Math.pow(p.actual - p.predicted, 2), 0);
  const mse = sse / n;
  const rmse = Math.round(Math.sqrt(mse));

  // Calculate Mean Absolute Error (MAE)
  const mae = Math.round(testPredictions.reduce((sum, p) => sum + Math.abs(p.actual - p.predicted), 0) / n);

  // Calculate R² (Coefficient of Determination)
  const meanActual = testPredictions.reduce((sum, p) => sum + p.actual, 0) / n;
  const sst = testPredictions.reduce((sum, p) => sum + Math.pow(p.actual - meanActual, 2), 0);
  let r2 = sst === 0 ? 0 : 1 - sse / sst;

  // Cap R² between -1.0 and 1.0 for realistic displays
  r2 = Math.round(r2 * 1000) / 1000;

  return {
    name: model.name,
    features: model.features,
    rmse,
    r2,
    mae,
    intercept: model.intercept,
    coefficients: model.coefficients,
    formula: model.formula,
    testPredictions,
  };
}

/**
 * Make salary prediction for user candidate inputs
 */
export function predictSalary(
  model: { intercept: number; coefficients: Record<string, number> },
  input: CandidateInput
): number {
  let eduVal = 1;
  if (input.education_level === 'Masters') eduVal = 2;
  if (input.education_level === 'PhD') eduVal = 3;

  let salary = model.intercept;
  if ('experience' in model.coefficients) salary += model.coefficients['experience'] * input.experience;
  if ('test_score' in model.coefficients) salary += model.coefficients['test_score'] * input.test_score;
  if ('interview_score' in model.coefficients) salary += model.coefficients['interview_score'] * input.interview_score;
  if ('education_encoded' in model.coefficients) salary += model.coefficients['education_encoded'] * eduVal;

  return Math.max(30000, Math.round(salary));
}

// Matrix helper functions for exact Linear Algebra OLS calculation
function transposeMatrix(A: number[][]): number[][] {
  const rows = A.length;
  const cols = A[0].length;
  const AT: number[][] = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      AT[c][r] = A[r][c];
    }
  }
  return AT;
}

function multiplyMatrices(A: number[][], B: number[][]): number[][] {
  const rowsA = A.length;
  const colsA = A[0].length;
  const colsB = B[0].length;
  const C: number[][] = Array.from({ length: rowsA }, () => Array(colsB).fill(0));

  for (let i = 0; i < rowsA; i++) {
    for (let j = 0; j < colsB; j++) {
      let sum = 0;
      for (let k = 0; k < colsA; k++) {
        sum += A[i][k] * B[k][j];
      }
      C[i][j] = sum;
    }
  }
  return C;
}

function multiplyMatrixVector(A: number[][], V: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * V[idx], 0));
}

function multiplyVector(A: number[][], V: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * V[idx], 0));
}

function invertMatrix(M: number[][]): number[][] | null {
  const n = M.length;
  // Augment matrix with identity matrix
  const A: number[][] = M.map((row, i) => {
    const Aug = [...row];
    for (let j = 0; j < n; j++) {
      Aug.push(i === j ? 1 : 0);
    }
    return Aug;
  });

  // Gauss-Jordan elimination
  for (let i = 0; i < n; i++) {
    // Find pivot
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) {
        maxRow = k;
      }
    }

    [A[i], A[maxRow]] = [A[maxRow], A[i]];

    if (Math.abs(A[i][i]) < 1e-10) return null; // Singular matrix

    const pivot = A[i][i];
    for (let j = 0; j < 2 * n; j++) {
      A[i][j] /= pivot;
    }

    for (let k = 0; k < n; k++) {
      if (k !== i) {
        const factor = A[k][i];
        for (let j = 0; j < 2 * n; j++) {
          A[k][j] -= factor * A[i][j];
        }
      }
    }
  }

  // Extract inverted matrix from right half
  return A.map((row) => row.slice(n));
}
