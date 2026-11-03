import React from 'react';
import { ModelMetrics } from '../types';
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine,
  Cell,
} from 'recharts';
import { Award, BarChart3, TrendingUp, Info, CheckCircle, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface PerformanceEvaluatorProps {
  singleModel: ModelMetrics;
  multiModel: ModelMetrics;
  onNextStep: () => void;
}

export const PerformanceEvaluator: React.FC<PerformanceEvaluatorProps> = ({
  singleModel,
  multiModel,
  onNextStep,
}) => {
  // Format scatter plot data for actual vs predicted
  const scatterDataSingle = singleModel.testPredictions.map((p) => ({
    id: p.id,
    actual: p.actual,
    predicted: p.predicted,
    residual: p.residual,
    name: `Cand #${p.id}`,
  }));

  const scatterDataMulti = multiModel.testPredictions.map((p) => ({
    id: p.id,
    actual: p.actual,
    predicted: p.predicted,
    residual: p.residual,
    name: `Cand #${p.id}`,
  }));

  // Combine for residual comparison chart
  const residualComparisonData = singleModel.testPredictions.map((p, idx) => {
    const multiPred = multiModel.testPredictions[idx];
    return {
      candidate: `Cand #${p.id}`,
      singleResidual: p.residual,
      multiResidual: multiPred ? multiPred.residual : 0,
      actual: p.actual,
    };
  });

  const rmseImprovement = singleModel.rmse - multiModel.rmse;
  const rmseImprovementPct = Math.round((rmseImprovement / singleModel.rmse) * 100);

  const r2Improvement = multiModel.r2 - singleModel.r2;

  return (
    <div className="space-y-6">
      
      {/* Title & Section Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                STEP 4
              </span>
              <h2 className="text-xl font-bold text-white">Evaluate Performance</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Rigorous test-set evaluation using RMSE (Root Mean Squared Error) and R² (Coefficient of Determination).
            </p>
          </div>
          <button
            onClick={onNextStep}
            className="self-start md:self-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer shadow-md"
          >
            Proceed to Step 5: Select & Save Best Model &rarr;
          </button>
        </div>
      </div>

      {/* Model Performance Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Card 1: Single Feature Model Performance */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Model 1: Single Feature (Experience)</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Baseline</span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test RMSE</div>
              <div className="text-lg font-bold text-slate-200 mt-0.5 font-mono">
                ${singleModel.rmse.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Average prediction error</div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test R² Score</div>
              <div className="text-lg font-bold text-slate-200 mt-0.5 font-mono">
                {singleModel.r2.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Variance explained</div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test MAE</div>
              <div className="text-lg font-bold text-slate-200 mt-0.5 font-mono">
                ${singleModel.mae.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Mean absolute error</div>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Single-feature regression relies exclusively on experience. While experience is a strong signal, it misses variations caused by interview performance, test scores, or education.
          </p>
        </div>

        {/* Card 2: Multiple Features Model Performance */}
        <div className="bg-[#1e293b] border border-sky-500/40 rounded-2xl p-5 space-y-4 shadow-md shadow-sky-500/5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-sky-400" />
              <span>Model 2: Multiple Features (Full Model)</span>
            </h3>
            <span className="bg-sky-500/20 text-sky-400 border border-sky-500/30 text-[10px] font-bold px-2 py-0.5 rounded-md">
              Outperforms Baseline
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-900 p-3 rounded-xl border border-sky-500/20">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test RMSE</div>
              <div className="text-lg font-bold text-sky-400 mt-0.5 font-mono">
                ${multiModel.rmse.toLocaleString()}
              </div>
              <div className="text-[10px] text-sky-400/80 font-medium mt-0.5">
                ↓ {rmseImprovementPct}% lower error
              </div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-sky-500/20">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test R² Score</div>
              <div className="text-lg font-bold text-sky-400 mt-0.5 font-mono">
                {multiModel.r2.toFixed(3)}
              </div>
              <div className="text-[10px] text-sky-400/80 font-medium mt-0.5">
                +{(r2Improvement).toFixed(3)} higher R²
              </div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-sky-500/20">
              <div className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold">Test MAE</div>
              <div className="text-lg font-bold text-sky-400 mt-0.5 font-mono">
                ${multiModel.mae.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Mean absolute error</div>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            By incorporating <strong className="text-white">experience, test_score, interview_score, and education_encoded</strong>, the multiple linear regression model significantly reduces prediction error.
          </p>
        </div>

      </div>

      {/* Recharts Visualizations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Actual vs. Predicted Salary Scatter Plot */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-sky-400" />
              <span>Actual vs. Predicted Salary (Test Set)</span>
            </h3>
            <span className="text-xs text-slate-400">45° Line = Perfect Prediction</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis
                  type="number"
                  dataKey="actual"
                  name="Actual Salary"
                  unit="$"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(val) => `$${val / 1000}k`}
                  domain={['auto', 'auto']}
                />
                <YAxis
                  type="number"
                  dataKey="predicted"
                  name="Predicted Salary"
                  unit="$"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickFormatter={(val) => `$${val / 1000}k`}
                  domain={['auto', 'auto']}
                />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ payload }) => {
                    if (payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-xs shadow-xl space-y-1">
                          <p className="font-bold text-white">{data.name}</p>
                          <p className="text-slate-300">Actual: <span className="font-mono text-sky-400">${data.actual?.toLocaleString()}</span></p>
                          <p className="text-slate-300">Predicted: <span className="font-mono text-cyan-300">${data.predicted?.toLocaleString()}</span></p>
                          <p className="text-slate-400 text-[11px]">Residual Error: ${data.residual?.toLocaleString()}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Scatter name="Single Feature (Exp)" data={scatterDataSingle} fill="#64748b" shape="circle" />
                <Scatter name="Multiple Features (Full)" data={scatterDataMulti} fill="#38bdf8" shape="diamond" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Residual Error Distribution */}
        <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <span>Residual Error Comparison per Candidate</span>
            </h3>
            <span className="text-xs text-slate-400">(Actual - Predicted)</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={residualComparisonData} margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="candidate" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  formatter={(val: any) => [`$${val?.toLocaleString()}`, 'Residual ($)']}
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <ReferenceLine y={0} stroke="#64748b" strokeWidth={1.5} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="singleResidual" name="Single Model Error" fill="#64748b" />
                <Bar dataKey="multiResidual" name="Multiple Model Error" fill="#38bdf8" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Metric Explanations Box */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-sky-400" />
          <span>Understanding Regression Metrics</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="font-bold text-sky-400 text-sm">1. RMSE (Root Mean Squared Error)</div>
            <p className="leading-relaxed text-slate-400">
              RMSE penalizes larger prediction errors more heavily due to squaring. In our test evaluation, the Multiple Linear Regression model achieved a lower RMSE (<strong className="text-white">${multiModel.rmse.toLocaleString()}</strong> vs <strong className="text-white">${singleModel.rmse.toLocaleString()}</strong>), confirming tighter salary predictions.
            </p>
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="font-bold text-sky-400 text-sm">2. R² (Coefficient of Determination)</div>
            <p className="leading-relaxed text-slate-400">
              R² represents the percentage of salary variation explained by the input features. Adding interview score, test score, and education increased R² from <strong className="text-white">{singleModel.r2.toFixed(3)}</strong> to <strong className="text-white">{multiModel.r2.toFixed(3)}</strong>.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
