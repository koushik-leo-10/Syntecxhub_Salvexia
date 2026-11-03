export interface DataRow {
  id: number;
  experience: number | null;
  test_score: number | null;
  interview_score: number | null;
  education_level: string;
  salary: number;
  [key: string]: string | number | null;
}

export interface ColumnMeta {
  name: string;
  type: 'numeric' | 'categorical' | 'target';
  missingCount: number;
  sampleValues: (string | number | null)[];
  mean?: number;
  median?: number;
  std?: number;
  min?: number;
  max?: number;
}

export interface DatasetConfig {
  id: string;
  name: string;
  description: string;
  rows: DataRow[];
  targetCol: string;
  predictorCols: string[];
}

export interface OutlierInfo {
  id: number;
  row: DataRow;
  feature: string;
  value: number | string;
  reason: string;
  metric: string;
  score: string;
  severity: 'high' | 'moderate';
}

export interface PreprocessingConfig {
  imputationStrategy: 'median' | 'mean' | 'drop';
  testSize: number; // e.g. 0.20
  randomState: number; // e.g. 42
  categoricalEncoding: 'ordinal' | 'onehot';
  excludeOutliers: boolean;
  outlierThreshold: number; // e.g. 1.25 or 1.5 multiplier
  customExcludedIds?: number[];
}

export interface ModelMetrics {
  name: string;
  features: string[];
  rmse: number;
  r2: number;
  mae: number;
  intercept: number;
  coefficients: Record<string, number>;
  formula: string;
  testPredictions: Array<{
    id: number;
    actual: number;
    predicted: number;
    residual: number;
    experience?: number;
  }>;
}

export interface CandidateInput {
  experience: number;
  test_score: number;
  interview_score: number;
  education_level: 'Bachelors' | 'Masters' | 'PhD';
}

export interface AiMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
