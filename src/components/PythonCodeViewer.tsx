import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, Terminal } from 'lucide-react';

interface PythonCodeViewerProps {
  code: string;
}

export const PythonCodeViewer: React.FC<PythonCodeViewerProps> = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'salvexia_salary_prediction.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-sky-500/10 text-sky-400 text-xs font-bold px-2.5 py-1 rounded-md border border-sky-500/20">
                EXECUTABLE PYTHON SCRIPT
              </span>
              <h2 className="text-xl font-bold text-white">Full Reproducible Python Script</h2>
            </div>
            <p className="text-sm text-slate-400 mt-1">
              Complete, zero-dependency Python script containing all 5 project sections with exact scikit-learn & pandas implementation.
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold px-3.5 py-2 rounded-lg border border-slate-800 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-sky-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy Script'}</span>
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center space-x-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-all shadow-md"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .py</span>
            </button>
          </div>
        </div>
      </div>

      {/* Script Code Block */}
      <div className="bg-[#1e293b] border border-slate-800 rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800">
          <div className="flex items-center space-x-2 font-mono">
            <FileCode className="w-4 h-4 text-sky-400" />
            <span className="text-white font-semibold">salvexia_salary_prediction.py</span>
          </div>
          <span>Python 3.10+ • scikit-learn • pandas • joblib</span>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto max-h-[650px] leading-relaxed">
          <pre>{code}</pre>
        </div>
      </div>

    </div>
  );
};
