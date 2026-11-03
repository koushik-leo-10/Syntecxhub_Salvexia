import React from 'react';
import { PreprocessingConfig, OutlierInfo } from '../types';
import { Settings, Sliders, Split, AlertTriangle, ShieldAlert, ShieldCheck, Filter, CheckCircle2, XCircle } from 'lucide-react';

interface DataPreparationProps {
  config: PreprocessingConfig;
  onChangeConfig: (newConfig: PreprocessingConfig) => void;
  processedRows: Array<{
    id: number;
    experience: number;
    test_score: number;
    interview_score: number;
    education_encoded: number;
    salary: number;
    imputedFields: string[];
    isOutlier?: boolean;
    outlierReason?: string;
  }>;
  detectedOutliers: OutlierInfo[];
  excludedOutlierIds: number[];
  logs: string[];
  trainCount: number;
  testCount: number;
  onNextStep: () => void;
}

export const DataPreparation: React.FC<DataPreparationProps> = ({
  config,
  onChangeConfig,
  processedRows,
  detectedOutliers,
  excludedOutlierIds,
  logs,
  trainCount,
  testCount,
  onNextStep,
}) => {
  const toggleIndividualOutlier = (id: number) => {
    const currentExcluded = config.customExcludedIds || detectedOutliers.map((o) => o.id);
    let nextExcluded: number[];

    if (currentExcluded.includes(id)) {
      nextExcluded = currentExcluded.filter((item) => item !== id);
    } else {
      nextExcluded = [...currentExcluded, id];
    }

    onChangeConfig({
      ...config,
      excludeOutliers: true,
      customExcludedIds: nextExcluded,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Section Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                STEP 2
              </span>
              <h2 className="text-xl font-bold text-white">Prepare the Data</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Impute missing values, encode categorical variables, filter outliers, and create reproducible train/test sets.
            </p>
          </div>
          <button
            onClick={onNextStep}
            className="self-start md:self-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer shadow-md"
          >
            Proceed to Step 3: Build Models &rarr;
          </button>
        </div>
      </div>

      {/* Preprocessing Controls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Missing Value Imputation Strategy */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <Settings className="w-4 h-4 text-sky-400" />
            <span>1. Missing Value Imputation</span>
          </div>
          <p className="text-xs text-slate-400">
            Fills NaN entries in numerical features (<code className="text-sky-400">experience</code>, <code className="text-sky-400">test_score</code>).
          </p>

          <div className="space-y-2 pt-1">
            {[
              { id: 'median', title: 'Median Imputation (Recommended)', desc: 'Robust against outliers. Preserves realistic distribution.' },
              { id: 'mean', title: 'Mean Imputation', desc: 'Fills with arithmetic average of valid feature values.' },
            ].map((option) => (
              <label
                key={option.id}
                onClick={() => onChangeConfig({ ...config, imputationStrategy: option.id as 'median' | 'mean' })}
                className={`flex items-start space-x-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  config.imputationStrategy === option.id
                    ? 'bg-sky-500/10 border-sky-500/40 text-white'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="imputation"
                  checked={config.imputationStrategy === option.id}
                  onChange={() => {}}
                  className="mt-1 accent-sky-500 cursor-pointer"
                />
                <div>
                  <div className="text-xs font-bold text-slate-200">{option.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{option.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Categorical Encoding Strategy */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <Sliders className="w-4 h-4 text-sky-400" />
            <span>2. Categorical Encoding</span>
          </div>
          <p className="text-xs text-slate-400">
            Encodes textual ordinal feature <code className="text-sky-400">education_level</code> into integer scale for matrix operations.
          </p>

          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
            <div className="font-semibold text-slate-200 flex items-center justify-between">
              <span>Ordinal Rank Mapping:</span>
              <span className="text-sky-400 text-[10px] font-mono">OrdinalEncoder</span>
            </div>
            <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-center">
              <div className="bg-[#1e293b] p-1.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Bachelors</div>
                <div className="font-bold text-sky-400">1</div>
              </div>
              <div className="bg-[#1e293b] p-1.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Masters</div>
                <div className="font-bold text-sky-400">2</div>
              </div>
              <div className="bg-[#1e293b] p-1.5 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">PhD</div>
                <div className="font-bold text-sky-400">3</div>
              </div>
            </div>
          </div>
        </div>

        {/* Train / Test Split Settings */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center space-x-2 text-white font-bold text-sm">
            <Split className="w-4 h-4 text-sky-400" />
            <span>3. Train / Test Split</span>
          </div>
          <p className="text-xs text-slate-400">
            Splits data reproducibly using <code className="text-sky-400">random_state={config.randomState}</code> seed.
          </p>

          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>Test Set Proportion:</span>
                <span className="font-mono text-sky-400 font-bold">{Math.round(config.testSize * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.4}
                step={0.05}
                value={config.testSize}
                onChange={(e) => onChangeConfig({ ...config, testSize: parseFloat(e.target.value) })}
                className="w-full accent-sky-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
              <span className="text-slate-400">Random State Seed:</span>
              <input
                type="number"
                value={config.randomState}
                onChange={(e) => onChangeConfig({ ...config, randomState: parseInt(e.target.value) || 42 })}
                className="w-16 bg-slate-900 border border-slate-700 rounded text-center text-white py-0.5 text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-xs pt-1">
              <div className="bg-slate-900/80 border border-slate-800 p-2 rounded-lg">
                <div className="text-slate-400 text-[10px]">Train Set (X_train)</div>
                <div className="text-sm font-bold text-sky-400">{trainCount} samples</div>
              </div>
              <div className="bg-slate-900/80 border border-slate-800 p-2 rounded-lg">
                <div className="text-slate-400 text-[10px]">Test Set (X_test)</div>
                <div className="text-sm font-bold text-cyan-400">{testCount} samples</div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Automated Outlier Detection & Anomaly Filter Section */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">4. Automated Outlier & Anomaly Detection</h3>
                <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {detectedOutliers.length} Flagged
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Identifies extreme values in <code className="text-amber-400">salary</code> or <code className="text-amber-400">experience</code> using IQR multiplier and Z-score deviation rules.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 shrink-0">
            <button
              onClick={() =>
                onChangeConfig({
                  ...config,
                  excludeOutliers: !config.excludeOutliers,
                  customExcludedIds: undefined,
                })
              }
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
                config.excludeOutliers
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                  : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-600'
              }`}
            >
              {config.excludeOutliers ? (
                <>
                  <ShieldAlert className="w-4 h-4" />
                  <span>Outlier Exclusion: ACTIVE</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Outlier Exclusion: INACTIVE</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sensitivity & Detection Details */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-1">
            <span className="text-slate-400 text-[10px]">IQR BOUND SENSITIVITY</span>
            <div className="flex gap-1.5 pt-1">
              {[
                { val: 1.25, label: '1.25x (Strict)' },
                { val: 1.5, label: '1.5x (Std)' },
                { val: 2.0, label: '2.0x (Relaxed)' },
              ].map((thresh) => (
                <button
                  key={thresh.val}
                  onClick={() => onChangeConfig({ ...config, outlierThreshold: thresh.val })}
                  className={`text-[10px] px-2 py-1 rounded border cursor-pointer font-mono font-medium transition-colors ${
                    (config.outlierThreshold || 1.25) === thresh.val
                      ? 'bg-sky-500/20 border-sky-500 text-sky-300 font-bold'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {thresh.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px]">DETECTION RULE</span>
            <div className="text-slate-200 font-semibold mt-0.5">Statistical IQR & Z-Score</div>
            <div className="text-[10px] text-slate-500">Values &gt; Q3 + {config.outlierThreshold || 1.25}x IQR or |Z| &ge; 1.75σ</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px]">FLAGGED RECORDS</span>
            <div className="text-amber-400 font-bold text-sm mt-0.5">{detectedOutliers.length} Anomaly Rows</div>
            <div className="text-[10px] text-slate-500">In salary target or experience feature</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <span className="text-slate-400 text-[10px]">TRAINING IMPACT</span>
            <div className={`font-bold text-sm mt-0.5 ${config.excludeOutliers ? 'text-amber-400' : 'text-slate-400'}`}>
              {config.excludeOutliers ? `${excludedOutlierIds.length} Rows Excluded` : 'All Rows Included'}
            </div>
            <div className="text-[10px] text-slate-500">
              {config.excludeOutliers ? 'Protects regression fit against extreme bias' : 'Includes raw anomalies in fit'}
            </div>
          </div>
        </div>

        {/* List of Detected Outliers */}
        {detectedOutliers.length > 0 ? (
          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Flagged Candidate Anomaly Details:</span>
              <span className="text-[11px] text-slate-500">Click toggle on any record to exclude/include specifically</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {detectedOutliers.map((outlier) => {
                const isExcluded = config.excludeOutliers && excludedOutlierIds.includes(outlier.id);
                return (
                  <div
                    key={outlier.id}
                    className={`p-3.5 rounded-xl border text-xs space-y-2 transition-all ${
                      isExcluded
                        ? 'bg-amber-500/10 border-amber-500/40 text-amber-200'
                        : 'bg-slate-900/80 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-white bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                          Row #{outlier.id}
                        </span>
                        <span className="font-bold text-amber-400 uppercase tracking-wider text-[10px]">
                          {outlier.feature} = {outlier.value}
                        </span>
                      </div>

                      <button
                        onClick={() => toggleIndividualOutlier(outlier.id)}
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                          isExcluded
                            ? 'bg-amber-500 text-slate-950 border-amber-300'
                            : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        {isExcluded ? 'EXCLUDED' : 'INCLUDE'}
                      </button>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-snug">{outlier.reason}</p>

                    <div className="flex items-center justify-between text-[10px] font-mono pt-1 border-t border-slate-800/80 text-slate-500">
                      <span>Metric: {outlier.metric}</span>
                      <span className="text-amber-400 font-bold">{outlier.score}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 text-center text-xs text-slate-400">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
            <span>No statistical anomalies detected in current dataset at threshold {config.outlierThreshold || 1.25}x IQR.</span>
          </div>
        )}
      </div>

      {/* Processed Data Table */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Cleaned & Preprocessed Dataset Matrix</span>
              <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] px-2 py-0.5 rounded font-mono">
                Ready for Linear Regression
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              All missing values imputed. Categorical features mapped to numeric integers. Outlier filter applied.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Experience (yrs)</th>
                <th className="py-2.5 px-3">Test Score</th>
                <th className="py-2.5 px-3">Interview Score</th>
                <th className="py-2.5 px-3">Education (Encoded)</th>
                <th className="py-2.5 px-3 font-semibold text-sky-400">Salary Target (y)</th>
                <th className="py-2.5 px-3">Outlier / Preprocessing Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {processedRows.map((row) => {
                const isExcluded = config.excludeOutliers && excludedOutlierIds.includes(row.id);
                return (
                  <tr
                    key={row.id}
                    className={`transition-colors ${
                      isExcluded
                        ? 'bg-amber-950/10 opacity-50'
                        : 'hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono text-slate-500">#{row.id}</td>
                    
                    <td className="py-2 px-3 font-mono">
                      <span className="text-white font-medium">{row.experience}</span>
                    </td>

                    <td className="py-2 px-3 font-mono">
                      <span className="text-white font-medium">{row.test_score}</span>
                    </td>

                    <td className="py-2 px-3 font-mono">
                      <span className="text-white font-medium">{row.interview_score}</span>
                    </td>

                    <td className="py-2 px-3 font-mono">
                      <span className="bg-sky-500/10 text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded font-bold">
                        {row.education_encoded}
                      </span>
                    </td>

                    <td className="py-2 px-3 font-mono font-bold text-sky-400">
                      ${row.salary.toLocaleString()}
                    </td>

                    <td className="py-2 px-3 text-[11px]">
                      {isExcluded ? (
                        <span className="text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded flex items-center gap-1 w-fit">
                          <XCircle className="w-3 h-3" />
                          <span>Excluded (Outlier)</span>
                        </span>
                      ) : row.isOutlier ? (
                        <span className="text-amber-400 font-medium flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Flagged Anomaly</span>
                        </span>
                      ) : row.imputedFields.length > 0 ? (
                        <span className="text-orange-400 font-medium">
                          ⚠️ {row.imputedFields.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-500">Clean record</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Step Logs & Decision Summary */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
          Preprocessing Decision Log
        </h3>
        <div className="bg-slate-900 font-mono text-xs text-sky-400/90 rounded-xl p-3.5 space-y-1.5 border border-slate-800 overflow-x-auto">
          {logs.map((log, i) => (
            <div key={i} className="flex items-start space-x-2">
              <span className="text-slate-600 select-none">&gt;</span>
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

