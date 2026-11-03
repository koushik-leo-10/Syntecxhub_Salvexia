import React, { useState } from 'react';
import { ModelMetrics, CandidateInput } from '../types';
import { predictSalary } from '../utils/mlEngine';
import { Trophy, Download, Copy, Check, Terminal, Play, Sparkles, User, GraduationCap, Briefcase, Award, Printer, FileText, X, CheckCircle2, Building2, Calendar, FileCheck } from 'lucide-react';

interface ModelExporterAndPredictorProps {
  singleModel: ModelMetrics;
  multiModel: ModelMetrics;
  pythonScript: string;
}

export const ModelExporterAndPredictor: React.FC<ModelExporterAndPredictorProps> = ({
  singleModel,
  multiModel,
  pythonScript,
}) => {
  const [copied, setCopied] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Candidate Live Predictor State
  const [candidateInput, setCandidateInput] = useState<CandidateInput>({
    experience: 5,
    test_score: 8.0,
    interview_score: 8.5,
    education_level: 'Masters',
  });

  const bestModel = multiModel.rmse <= singleModel.rmse ? multiModel : singleModel;

  const predictedSalaryMulti = predictSalary(multiModel, candidateInput);
  const predictedSalarySingle = predictSalary(singleModel, candidateInput);

  const handleCopyPython = () => {
    navigator.clipboard.writeText(pythonScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPython = () => {
    const blob = new Blob([pythonScript], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'salvexia_salary_prediction.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Inference Python code snippet
  const inferenceCodeSnippet = `import joblib
import pandas as pd

# Load saved model package
package = joblib.load('salvexia_salary_model.joblib')
model = package['model']
edu_map = package['education_mapping']

# Define new candidate profile
new_candidate = {
    'experience': ${candidateInput.experience},
    'test_score': ${candidateInput.test_score},
    'interview_score': ${candidateInput.interview_score},
    'education_level': '${candidateInput.education_level}'
}

# Preprocess candidate inputs
encoded_edu = edu_map.get(new_candidate['education_level'], 1)
input_df = pd.DataFrame([{
    'experience': new_candidate['experience'],
    'test_score': new_candidate['test_score'],
    'interview_score': new_candidate['interview_score'],
    'education_encoded': encoded_edu
}])

# Predict salary
predicted_salary = model.predict(input_df)[0]
print(f"Predicted Salary: \${predicted_salary:,.2f}")`;

  const reportDateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      
      {/* Title & Section Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                STEP 5
              </span>
              <h2 className="text-xl font-bold text-white">Select, Save Model & Inference</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Select best-performing model based on test RMSE & R², export joblib payload, and make live predictions.
            </p>
          </div>
          <div className="flex items-center space-x-2 flex-wrap gap-2">
            <button
              onClick={() => setShowReportModal(true)}
              className="bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700 shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Summary Report</span>
            </button>
            <button
              onClick={handleDownloadPython}
              className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .py Script</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected Winner Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-[#1e293b] to-slate-900 border border-sky-500/30 rounded-2xl p-5 relative overflow-hidden no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 shrink-0">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                  BEST PERFORMING MODEL SELECTED
                </span>
              </div>
              <h3 className="text-lg font-bold text-white mt-0.5">{bestModel.name}</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Selected based on lowest test RMSE (<strong className="text-sky-400">${bestModel.rmse.toLocaleString()}</strong>) and highest R² (<strong className="text-sky-400">{bestModel.r2.toFixed(3)}</strong>).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowReportModal(true)}
              className="bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 font-semibold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Report Summary</span>
            </button>
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 text-right text-xs space-y-1 shrink-0">
              <div className="text-slate-400 text-[10px]">Model Format</div>
              <div className="font-mono font-bold text-sky-400">salvexia_salary_model.joblib</div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Candidate Predictor Widget */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-6 space-y-6 no-print">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-400" />
              <span>Interactive Candidate Salary Predictor</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Adjust candidate profile parameters below to instantly calculate predicted salary using the trained models.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Input Sliders */}
          <div className="lg:col-span-7 space-y-5">
            
            {/* Experience Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-sky-400" />
                  <span>Work Experience (Years):</span>
                </label>
                <span className="font-mono font-bold text-sky-400 text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {candidateInput.experience} yrs
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={candidateInput.experience}
                onChange={(e) => setCandidateInput({ ...candidateInput, experience: parseInt(e.target.value) || 0 })}
                className="w-full accent-sky-500 cursor-pointer h-2 bg-slate-900 rounded-lg"
              />
            </div>

            {/* Written Test Score Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-200 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Technical Test Score (out of 10):</span>
                </label>
                <span className="font-mono font-bold text-cyan-400 text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {candidateInput.test_score.toFixed(1)} / 10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={candidateInput.test_score}
                onChange={(e) => setCandidateInput({ ...candidateInput, test_score: parseFloat(e.target.value) || 5 })}
                className="w-full accent-cyan-500 cursor-pointer h-2 bg-slate-900 rounded-lg"
              />
            </div>

            {/* Interview Rating Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-200 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-sky-400" />
                  <span>Interview Rating (out of 10):</span>
                </label>
                <span className="font-mono font-bold text-sky-400 text-sm bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {candidateInput.interview_score.toFixed(1)} / 10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={0.5}
                value={candidateInput.interview_score}
                onChange={(e) => setCandidateInput({ ...candidateInput, interview_score: parseFloat(e.target.value) || 5 })}
                className="w-full accent-sky-500 cursor-pointer h-2 bg-slate-900 rounded-lg"
              />
            </div>

            {/* Education Degree Selector */}
            <div className="space-y-2">
              <label className="font-bold text-slate-200 text-xs flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-sky-400" />
                <span>Education Degree Level:</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Bachelors', 'Masters', 'PhD'] as const).map((degree) => (
                  <button
                    key={degree}
                    type="button"
                    onClick={() => setCandidateInput({ ...candidateInput, education_level: degree })}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold cursor-pointer border transition-all ${
                      candidateInput.education_level === degree
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500/50 shadow-md'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {degree}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Prediction Output Card */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                Predicted Salary (Multiple Model)
              </div>
              <div className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-cyan-300 font-mono tracking-tight">
                ${predictedSalaryMulti.toLocaleString()} <span className="text-xs text-slate-400 font-normal">/ yr</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Based on experience, test score, interview rating & degree.
              </p>
            </div>

            <div className="border-t border-slate-800/80 pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Single-Feature Model Prediction:</span>
                <span className="font-mono font-bold text-slate-400">${predictedSalarySingle.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Model Variance / Delta:</span>
                <span className="font-mono font-bold text-sky-400">
                  {predictedSalaryMulti >= predictedSalarySingle ? '+' : ''}${(predictedSalaryMulti - predictedSalarySingle).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl text-xs text-slate-300 space-y-1.5">
              <div className="font-bold text-sky-400 text-[11px]">Salary Component Breakdown:</div>
              <div className="space-y-1 font-mono text-[11px] text-slate-400">
                <div className="flex justify-between">
                  <span>Base Intercept:</span>
                  <span>${multiModel.intercept.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-cyan-400">
                  <span>Exp Impact ({candidateInput.experience} yrs):</span>
                  <span>+${Math.round((multiModel.coefficients['experience'] || 0) * candidateInput.experience).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-cyan-400">
                  <span>Test Score Impact ({candidateInput.test_score}):</span>
                  <span>+${Math.round((multiModel.coefficients['test_score'] || 0) * candidateInput.test_score).toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Code Snippet to Load Saved Model & Inference */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3 no-print">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">Python Model Loading & Inference Code</h3>
          </div>
          <button
            onClick={handleCopyPython}
            className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-sky-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono text-xs text-sky-400/90 overflow-x-auto">
          <pre>{inferenceCodeSnippet}</pre>
        </div>
      </div>

      {/* Printable Summary Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:border-none print:w-full print:bg-white print:text-black print:rounded-none">
            
            {/* Modal Header Actions (Hidden when printing) */}
            <div className="no-print bg-[#1e293b] border-b border-slate-800 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileCheck className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-base font-bold text-white">Printable Summary Report</h3>
                  <p className="text-xs text-slate-400">Executive regression metrics and model evaluation summary</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handlePrint}
                  className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save as PDF</span>
                </button>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Report Document Content */}
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6 text-slate-200 print:text-black print:p-0 print:overflow-visible">
              
              {/* Document Header */}
              <div className="border-b border-slate-800 print:border-black pb-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-sky-400 print:text-slate-700 uppercase tracking-widest">
                      SALVEXIA MACHINE LEARNING PIPELINE REPORT
                    </span>
                    <h1 className="text-2xl font-black text-white print:text-black tracking-tight mt-1">
                      Salary Prediction Model Evaluation & Deployment Summary
                    </h1>
                  </div>
                  <div className="hidden sm:block text-right">
                    <div className="text-lg font-bold text-sky-400 print:text-black">SALVEXIA</div>
                    <div className="text-[11px] text-slate-400 print:text-slate-600">Project 2 • Machine Learning</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-950/60 print:bg-slate-100 p-3.5 rounded-xl border border-slate-800 print:border-slate-300 text-xs">
                  <div>
                    <span className="text-slate-400 print:text-slate-500 block text-[10px]">REPORT DATE</span>
                    <strong className="text-slate-200 print:text-black font-semibold">{reportDateStr}</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 print:text-slate-500 block text-[10px]">AUTHOR</span>
                    <strong className="text-slate-200 print:text-black font-semibold">Ruben Hassid</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 print:text-slate-500 block text-[10px]">DATASET</span>
                    <strong className="text-slate-200 print:text-black font-semibold">salary_data.csv</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 print:text-slate-500 block text-[10px]">TARGET VARIABLE (y)</span>
                    <strong className="text-sky-400 print:text-black font-semibold">salary ($ USD)</strong>
                  </div>
                </div>
              </div>

              {/* Executive Summary Box */}
              <div className="bg-sky-500/10 print:bg-slate-100 border border-sky-500/30 print:border-slate-300 rounded-xl p-4 space-y-2">
                <div className="flex items-center space-x-2 text-sky-400 print:text-black font-bold text-xs uppercase tracking-wider">
                  <Trophy className="w-4 h-4" />
                  <span>Executive Model Selection Summary</span>
                </div>
                <p className="text-xs text-slate-300 print:text-slate-800 leading-relaxed">
                  The <strong className="text-white print:text-black font-bold">Multiple Linear Regression Model</strong> has been verified as the optimal production pipeline candidate. Incorporating technical test scores, interview ratings, and degree qualification alongside work experience reduced prediction error (Test RMSE) by <strong className="text-sky-400 print:text-black">{Math.round(((singleModel.rmse - multiModel.rmse) / singleModel.rmse) * 100)}%</strong> compared to the baseline single-feature model, achieving a coefficient of determination (R²) of <strong className="text-sky-400 print:text-black">{multiModel.r2.toFixed(3)}</strong>.
                </p>
              </div>

              {/* Model Comparison Table */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider">
                  1. Model Performance & Evaluation Comparison
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 print:border-slate-400 text-slate-400 print:text-slate-700 bg-slate-950/80 print:bg-slate-200">
                        <th className="py-2.5 px-3">Model Architecture</th>
                        <th className="py-2.5 px-3">Predictors (X)</th>
                        <th className="py-2.5 px-3">Test RMSE ($)</th>
                        <th className="py-2.5 px-3">Test MAE ($)</th>
                        <th className="py-2.5 px-3">Test R² Score</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 print:divide-slate-300 text-slate-200 print:text-black">
                      <tr>
                        <td className="py-2.5 px-3 font-semibold">Model 1: Single Linear Regression</td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">experience</td>
                        <td className="py-2.5 px-3 font-mono">${singleModel.rmse.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono">${singleModel.mae.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono">{singleModel.r2.toFixed(3)}</td>
                        <td className="py-2.5 px-3"><span className="text-slate-400">Baseline</span></td>
                      </tr>
                      <tr className="bg-sky-500/5 print:bg-slate-100 font-medium">
                        <td className="py-2.5 px-3 font-bold text-sky-300 print:text-black flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 print:text-black" />
                          <span>Model 2: Multiple Linear Regression</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px]">exp, test, int, edu</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-400 print:text-black">${multiModel.rmse.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-400 print:text-black">${multiModel.mae.toLocaleString()}</td>
                        <td className="py-2.5 px-3 font-mono font-bold text-sky-400 print:text-black">{multiModel.r2.toFixed(3)}</td>
                        <td className="py-2.5 px-3">
                          <span className="bg-sky-500/20 print:bg-slate-300 text-sky-300 print:text-black px-2 py-0.5 rounded font-bold text-[10px]">
                            WINNER / PRODUCTION
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Formula & Coefficients Breakdown */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider">
                  2. Winning Model Formula & Coefficients Breakdown
                </h3>
                <div className="bg-slate-950 print:bg-slate-100 border border-slate-800 print:border-slate-300 p-3 rounded-xl font-mono text-xs text-sky-300 print:text-black">
                  {multiModel.formula}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="text-slate-400 print:text-slate-600 text-[10px]">Intercept (β₀)</div>
                    <div className="font-mono font-bold text-white print:text-black mt-0.5">${multiModel.intercept.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Base starting salary</div>
                  </div>
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="text-slate-400 print:text-slate-600 text-[10px]">Experience (β₁)</div>
                    <div className="font-mono font-bold text-sky-400 print:text-black mt-0.5">+${Math.round(multiModel.coefficients['experience'] || 0).toLocaleString()} / yr</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Value per work year</div>
                  </div>
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="text-slate-400 print:text-slate-600 text-[10px]">Test Score (β₂)</div>
                    <div className="font-mono font-bold text-sky-400 print:text-black mt-0.5">+${Math.round(multiModel.coefficients['test_score'] || 0).toLocaleString()} / pt</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Value per test point</div>
                  </div>
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="text-slate-400 print:text-slate-600 text-[10px]">Interview Score (β₃)</div>
                    <div className="font-mono font-bold text-sky-400 print:text-black mt-0.5">+${Math.round(multiModel.coefficients['interview_score'] || 0).toLocaleString()} / pt</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">Value per rating pt</div>
                  </div>
                </div>
              </div>

              {/* Sample Candidate Benchmark */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider">
                  3. Sample Candidate Inference Benchmark
                </h3>
                <div className="bg-slate-950/80 print:bg-slate-100 border border-slate-800 print:border-slate-300 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-300 print:text-slate-700">Candidate Inputs:</div>
                    <ul className="space-y-1 font-mono text-[11px] text-slate-400 print:text-slate-800">
                      <li>• Experience: {candidateInput.experience} years</li>
                      <li>• Technical Test Score: {candidateInput.test_score} / 10</li>
                      <li>• Interview Rating: {candidateInput.interview_score} / 10</li>
                      <li>• Education Level: {candidateInput.education_level}</li>
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <div className="font-semibold text-slate-300 print:text-slate-700">Predicted Output:</div>
                    <div className="text-2xl font-bold font-mono text-sky-400 print:text-black">
                      ${predictedSalaryMulti.toLocaleString()} <span className="text-xs font-normal text-slate-400 print:text-slate-600">/ yr</span>
                    </div>
                    <div className="text-[10px] text-slate-400 print:text-slate-600">
                      Calculated using production model weights (Joblib payload package: salvexia_salary_model.joblib).
                    </div>
                  </div>
                </div>
              </div>

              {/* Preprocessing & Technical Specs */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white print:text-black uppercase tracking-wider">
                  4. Data Preprocessing & Reproducibility Specifications
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="font-semibold text-slate-200 print:text-black">Imputation Strategy</div>
                    <p className="text-[11px] text-slate-400 print:text-slate-700 mt-1">
                      Numerical missing values filled using Median strategy to avoid outlier bias.
                    </p>
                  </div>
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="font-semibold text-slate-200 print:text-black">Categorical Encoding</div>
                    <p className="text-[11px] text-slate-400 print:text-slate-700 mt-1">
                      OrdinalEncoder mapping: Bachelors = 1, Masters = 2, PhD = 3.
                    </p>
                  </div>
                  <div className="bg-slate-950/60 print:bg-slate-100 p-3 rounded-lg border border-slate-800 print:border-slate-300">
                    <div className="font-semibold text-slate-200 print:text-black">Validation Split</div>
                    <p className="text-[11px] text-slate-400 print:text-slate-700 mt-1">
                      80% Training Set / 20% Test Set using random_state=42 seed.
                    </p>
                  </div>
                </div>
              </div>

              {/* Document Sign-off Footer Stamp */}
              <div className="border-t border-slate-800 print:border-slate-400 pt-4 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 print:text-slate-600 gap-2">
                <div>Salvexia AI Workbench • Certified ML Pipeline Evaluation Report</div>
                <div className="font-mono">Document ID: SX-ML-2026-VAL</div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

