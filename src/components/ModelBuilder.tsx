import React from 'react';
import { ModelMetrics } from '../types';
import { Cpu, Binary, Calculator, CheckCircle2, FunctionSquare, Award, Sparkles } from 'lucide-react';

interface ModelBuilderProps {
  singleModel: ModelMetrics;
  multiModel: ModelMetrics;
  onNextStep: () => void;
}

export const ModelBuilder: React.FC<ModelBuilderProps> = ({
  singleModel,
  multiModel,
  onNextStep,
}) => {
  const isSingleBest = singleModel.r2 > multiModel.r2;
  const isMultiBest = multiModel.r2 >= singleModel.r2;

  return (
    <div className="space-y-6">
      
      {/* Title & Section Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                STEP 3
              </span>
              <h2 className="text-xl font-bold text-white">Build Regression Models</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Train Ordinary Least Squares (OLS) Linear Regression models on identical training splits for fair baseline comparison.
            </p>
          </div>
          <button
            onClick={onNextStep}
            className="self-start md:self-auto bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer shadow-md"
          >
            Proceed to Step 4: Evaluate Performance &rarr;
          </button>
        </div>
      </div>

      {/* Model Cards Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Model 1: Single-Feature Linear Regression */}
        <div className={`bg-[#1e293b] rounded-2xl p-5 space-y-4 relative overflow-hidden transition-all ${
          isSingleBest
            ? 'border-2 border-sky-500/60 shadow-lg shadow-sky-500/10'
            : 'border border-slate-800'
        }`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold text-sm">
                1
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Single-Feature Linear Regression</h3>
                <p className="text-xs text-slate-400">Baseline predictor model</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isSingleBest && (
                <span className="bg-sky-500 text-slate-950 font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-sky-300 flex items-center gap-1 shadow-sm tracking-wide">
                  <Award className="w-3 h-3" />
                  <span>Best Fit (R² = {singleModel.r2.toFixed(3)})</span>
                </span>
              )}
              <span className="bg-slate-900 text-slate-300 text-[10px] font-mono px-2.5 py-1 rounded-lg border border-slate-800">
                1 Predictor Feature
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Selected Single Predictor Feature:</div>
            <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs text-sky-400 font-mono flex items-center justify-between">
              <span>experience (years)</span>
              <span className="text-slate-500 text-[11px]">highest correlation r = +0.89</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Trained OLS Regression Formula:</div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 font-mono text-xs text-white overflow-x-auto">
              {singleModel.formula}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-3 space-y-2">
            <div className="text-xs font-semibold text-slate-300">Model Parameters (Coefficients):</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Intercept (β₀)</div>
                <div className="font-mono font-bold text-white">${singleModel.intercept.toLocaleString()}</div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Slope β₁ (experience)</div>
                <div className="font-mono font-bold text-sky-400">+${Math.round(singleModel.coefficients['experience'] || 0).toLocaleString()} / yr</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-xl text-xs text-slate-300 border border-slate-800">
            <strong>Interpretation:</strong> Every additional year of experience predicts a salary increase of approximately <strong className="text-sky-400">${Math.round(singleModel.coefficients['experience'] || 0).toLocaleString()}</strong>, starting from a base intercept of ${singleModel.intercept.toLocaleString()}.
          </div>
        </div>

        {/* Model 2: Multiple Linear Regression */}
        <div className={`bg-[#1e293b] rounded-2xl p-5 space-y-4 relative overflow-hidden transition-all ${
          isMultiBest
            ? 'border-2 border-sky-500/60 shadow-lg shadow-sky-500/10'
            : 'border border-slate-800'
        }`}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 font-bold text-sm">
                2
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Multiple Linear Regression</h3>
                <p className="text-xs text-slate-400">Full candidate evaluation model</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isMultiBest && (
                <span className="bg-sky-500 text-slate-950 font-extrabold text-[10px] px-2.5 py-1 rounded-full border border-sky-300 flex items-center gap-1 shadow-sm tracking-wide">
                  <Award className="w-3 h-3" />
                  <span>Best Fit (R² = {multiModel.r2.toFixed(3)})</span>
                </span>
              )}
              <span className="bg-sky-500/10 text-sky-400 text-[10px] font-mono px-2.5 py-1 rounded-lg border border-sky-500/30">
                4 Predictor Features
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Selected Predictor Features (X):</div>
            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              {['experience', 'test_score', 'interview_score', 'education_encoded'].map((feat) => (
                <span key={feat} className="bg-slate-900 text-sky-400 border border-slate-800 px-2 py-1 rounded-lg">
                  {feat}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-300">Trained OLS Regression Formula:</div>
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 font-mono text-xs text-sky-300 overflow-x-auto">
              {multiModel.formula}
            </div>
          </div>

          <div className="border-t border-slate-800/80 pt-3 space-y-2">
            <div className="text-xs font-semibold text-slate-300">Feature Coefficients Breakdown:</div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">Intercept (β₀)</div>
                <div className="font-mono font-bold text-white">${multiModel.intercept.toLocaleString()}</div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">β₁ (Experience)</div>
                <div className="font-mono font-bold text-sky-400">+${Math.round(multiModel.coefficients['experience'] || 0).toLocaleString()}</div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">β₂ (Test Score)</div>
                <div className="font-mono font-bold text-sky-400">+${Math.round(multiModel.coefficients['test_score'] || 0).toLocaleString()}</div>
              </div>
              <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                <div className="text-slate-400 text-[10px]">β₃ (Interview Score)</div>
                <div className="font-mono font-bold text-sky-400">+${Math.round(multiModel.coefficients['interview_score'] || 0).toLocaleString()}</div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-xl text-xs text-slate-300 border border-slate-800">
            <strong>Interpretation:</strong> Multiple Linear Regression accounts for test performance, interview feedback, and degree alongside experience, capturing holistic candidate quality.
          </div>
        </div>

      </div>

      {/* Regression Theory & Mathematical Normal Equation */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <FunctionSquare className="w-4 h-4 text-sky-400" />
          <span>Ordinary Least Squares (OLS) Closed-Form Normal Equation</span>
        </h3>
        <p className="text-xs text-slate-400">
          Both models are fit by solving the exact linear algebra normal equation to minimize sum of squared residuals:
        </p>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 text-center font-mono text-sky-400 text-sm">
          β = (Xᵀ X)⁻¹ Xᵀ y
        </div>

        <p className="text-xs text-slate-400">
          Where <code className="text-slate-200">X</code> is the N x (P+1) feature design matrix with a leading column of 1s for the bias term, and <code className="text-slate-200">y</code> is the target salary vector.
        </p>
      </div>

    </div>
  );
};
