import React from 'react';
import { Database, Upload, RefreshCw } from 'lucide-react';
import { DatasetConfig } from '../types';

interface HeaderProps {
  datasets: DatasetConfig[];
  selectedDatasetId: string;
  onSelectDataset: (id: string) => void;
  onRunPipeline: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onFileUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  datasets,
  selectedDatasetId,
  onSelectDataset,
  onRunPipeline,
  activeTab,
  setActiveTab,
  onFileUpload,
}) => {
  return (
    <header className="bg-[#1e293b]/50 backdrop-blur-md border-b border-slate-800 text-white sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center font-bold text-slate-900 text-xl tracking-tight shadow-md shadow-sky-500/20">
              SX
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-semibold tracking-tight text-white">
                  Salvexia <span className="text-sky-400 font-light text-sm ml-1.5">Project 2: Salary Prediction</span>
                </h1>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <span>Made by</span>
                <a
                  href="https://ruben.substack.com/subscribe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sky-400 hover:text-sky-300 underline font-medium"
                >
                  Ruben Hassid
                </a>
                <span>• Machine Learning Studio</span>
              </p>
            </div>
          </div>

          {/* Controls & Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Dataset selector */}
            <div className="flex items-center space-x-2 bg-slate-900/80 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-xs text-slate-300">
              <Database className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <select
                value={selectedDatasetId}
                onChange={(e) => onSelectDataset(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer pr-2 font-medium"
              >
                {datasets.map((d) => (
                  <option key={d.id} value={d.id} className="bg-slate-900 text-white">
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Upload CSV button */}
            <label className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer transition-colors">
              <Upload className="w-3.5 h-3.5 text-slate-400" />
              <span>Upload CSV</span>
              <input type="file" accept=".csv" onChange={onFileUpload} className="hidden" />
            </label>

            {/* Run Pipeline Button */}
            <button
              onClick={onRunPipeline}
              className="flex items-center space-x-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Re-run Pipeline</span>
            </button>
          </div>
        </div>

        {/* Step Navigation Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto mt-3.5 pt-2 border-t border-slate-800/80 text-xs scrollbar-none">
          {[
            { id: '1-inspect', label: '1. Inspect Dataset', icon: '🔍' },
            { id: '2-prepare', label: '2. Prepare Data', icon: '⚙️' },
            { id: '3-models', label: '3. Build Models', icon: '🧠' },
            { id: '4-evaluate', label: '4. Evaluate Performance', icon: '📊' },
            { id: '5-export', label: '5. Select Model & Predict', icon: '🚀' },
            { id: 'python-code', label: 'Python Script (.py)', icon: '🐍' },
            { id: 'ai-mentor', label: 'AI DS Mentor', icon: '✨' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
};
