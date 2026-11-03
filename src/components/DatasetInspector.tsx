import React from 'react';
import { DataRow, ColumnMeta } from '../types';
import { AlertCircle, CheckCircle2, Table, Hash, AlertTriangle, Layers, TrendingUp } from 'lucide-react';

interface DatasetInspectorProps {
  rows: DataRow[];
  targetCol: string;
  predictorCols: string[];
  columnsMeta: ColumnMeta[];
  duplicateCount: number;
  correlations: Record<string, number>;
  datasetName: string;
  datasetDescription: string;
  onNextStep: () => void;
}

export const DatasetInspector: React.FC<DatasetInspectorProps> = ({
  rows,
  targetCol,
  predictorCols,
  columnsMeta,
  duplicateCount,
  correlations,
  datasetName,
  datasetDescription,
  onNextStep,
}) => {
  const missingTotal = columnsMeta.reduce((sum, col) => sum + col.missingCount, 0);

  return (
    <div className="space-y-6">
      
      {/* Title & Section Overview */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                STEP 1
              </span>
              <h2 className="text-xl font-bold text-white">Inspect the Dataset</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Loaded <span className="text-sky-400 font-semibold">{datasetName}</span>. Review structure, missing values, predictor features, and target variable.
            </p>
          </div>
          <button
            onClick={onNextStep}
            className="self-start md:self-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer shadow-md"
          >
            Proceed to Step 2: Prepare Data &rarr;
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-medium mb-1">
            <Table className="w-4 h-4 text-sky-400" />
            <span>Dataset Rows & Features</span>
          </div>
          <div className="text-2xl font-bold text-white my-1">
            {rows.length} <span className="text-xs text-slate-400 font-normal">rows x {columnsMeta.length} cols</span>
          </div>
          <p className="text-[11px] text-slate-500">Complete candidate dataset</p>
        </div>

        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-medium mb-1">
            <Hash className="w-4 h-4 text-sky-400" />
            <span>Target Variable (y)</span>
          </div>
          <div className="text-2xl font-bold font-mono text-sky-400 capitalize my-1">{targetCol}</div>
          <p className="text-[11px] text-slate-500">Continuous annual salary ($)</p>
        </div>

        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-medium mb-1">
            <AlertTriangle className={`w-4 h-4 ${missingTotal > 0 ? 'text-orange-400' : 'text-sky-400'}`} />
            <span>Missing Values</span>
          </div>
          <div className={`text-2xl font-bold font-mono my-1 ${missingTotal > 0 ? 'text-orange-400' : 'text-sky-400'}`}>
            {missingTotal} <span className="text-xs text-slate-400 font-normal">null cells</span>
          </div>
          <p className="text-[11px] text-slate-500">
            {missingTotal > 0 ? 'Requires imputation in Step 2' : 'No missing values found'}
          </p>
        </div>

        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center space-x-2 text-slate-400 text-xs font-medium mb-1">
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Duplicate Records</span>
          </div>
          <div className="text-2xl font-bold text-white font-mono my-1">{duplicateCount}</div>
          <p className="text-[11px] text-slate-500">
            {duplicateCount === 0 ? 'All rows are unique' : 'Duplicates present'}
          </p>
        </div>
      </div>

      {/* Feature & Target Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Columns Schema Table */}
        <div className="lg:col-span-2 bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Column Metadata & Data Types</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                  <th className="py-2.5 px-3">Column Name</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Missing</th>
                  <th className="py-2.5 px-3">Mean / Mode</th>
                  <th className="py-2.5 px-3">Range [Min - Max]</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-200">
                {columnsMeta.map((col) => (
                  <tr key={col.name} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-white">
                      {col.name}
                      {col.name === targetCol && (
                        <span className="ml-1.5 bg-sky-500/20 text-sky-400 text-[10px] px-1.5 py-0.5 rounded">Target</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      {col.name === targetCol ? (
                        <span className="text-sky-400 font-medium">Target (y)</span>
                      ) : (
                        <span className="text-slate-400">Predictor (X)</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-slate-300">{col.type}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      {col.missingCount > 0 ? (
                        <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded text-[11px] font-medium">
                          {col.missingCount} missing
                        </span>
                      ) : (
                        <span className="text-slate-500">0</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-300">
                      {col.mean !== undefined ? col.mean.toFixed(1) : col.sampleValues[0] || 'N/A'}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-400">
                      {col.min !== undefined && col.max !== undefined
                        ? `[${col.min} - ${col.max}]`
                        : 'Categorical'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Pearson Correlation with Salary Target */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-sky-400" />
            <span>Correlation with Target ({targetCol})</span>
          </h3>
          <p className="text-xs text-slate-400">
            Pearson linear correlation coefficient (r) with salary. Higher correlation indicates stronger predictive power.
          </p>

          <div className="space-y-3 pt-1">
            {Object.entries(correlations).map(([feat, r]) => {
              const val = typeof r === 'number' ? r : 0;
              const absR = Math.abs(val);
              const pct = Math.round(absR * 100);
              return (
                <div key={feat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-200">{feat}</span>
                    <span className="font-mono text-sky-400 font-bold">r = {val.toFixed(3)}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-slate-900/60 rounded-xl p-3 border border-slate-800 text-xs text-slate-300 space-y-1 mt-4">
            <p className="font-semibold text-sky-400">Key Finding:</p>
            <p className="text-slate-400">
              <strong className="text-white">experience</strong> shows the highest positive correlation with salary, making it the ideal choice for single-feature linear regression.
            </p>
          </div>
        </div>

      </div>

      {/* Raw Dataset Table */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Raw Dataset Records (First {rows.length} Candidates)</h3>
          <span className="text-xs text-slate-400">Missing values highlighted in orange badge</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/80">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Experience (yrs)</th>
                <th className="py-2.5 px-3">Test Score (10)</th>
                <th className="py-2.5 px-3">Interview Score (10)</th>
                <th className="py-2.5 px-3">Education Level</th>
                <th className="py-2.5 px-3 font-semibold text-sky-400">Salary ($ USD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="py-2 px-3 font-mono text-slate-500">#{row.id}</td>
                  
                  {/* Experience */}
                  <td className="py-2 px-3">
                    {row.experience === null || row.experience === undefined ? (
                      <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-mono font-bold text-[11px]">
                        NaN (Missing)
                      </span>
                    ) : (
                      <span className="font-mono text-slate-200">{row.experience} yrs</span>
                    )}
                  </td>

                  {/* Test Score */}
                  <td className="py-2 px-3">
                    {row.test_score === null || row.test_score === undefined ? (
                      <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-mono font-bold text-[11px]">
                        NaN (Missing)
                      </span>
                    ) : (
                      <span className="font-mono text-slate-200">{row.test_score}</span>
                    )}
                  </td>

                  {/* Interview Score */}
                  <td className="py-2 px-3">
                    {row.interview_score === null || row.interview_score === undefined ? (
                      <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 px-2 py-0.5 rounded font-mono text-[11px]">
                        NaN
                      </span>
                    ) : (
                      <span className="font-mono text-slate-200">{row.interview_score}</span>
                    )}
                  </td>

                  {/* Education */}
                  <td className="py-2 px-3">
                    <span className="bg-slate-900 text-slate-300 px-2 py-0.5 rounded text-[11px] font-medium border border-slate-800">
                      {row.education_level || 'Bachelors'}
                    </span>
                  </td>

                  {/* Salary Target */}
                  <td className="py-2 px-3 font-mono font-bold text-sky-400">
                    ${row.salary?.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
