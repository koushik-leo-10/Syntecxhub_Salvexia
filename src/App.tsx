/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { defaultDatasets } from './data/datasets';
import { DatasetConfig, PreprocessingConfig, DataRow } from './types';
import {
  inspectDataset,
  preprocessDataset,
  splitTrainTest,
  trainOLS,
  evaluateModel,
} from './utils/mlEngine';
import { generateExecutablePythonScript } from './data/pythonScriptTemplate';

import { Header } from './components/Header';
import { DatasetInspector } from './components/DatasetInspector';
import { DataPreparation } from './components/DataPreparation';
import { ModelBuilder } from './components/ModelBuilder';
import { PerformanceEvaluator } from './components/PerformanceEvaluator';
import { ModelExporterAndPredictor } from './components/ModelExporterAndPredictor';
import { PythonCodeViewer } from './components/PythonCodeViewer';
import { AiAssistant } from './components/AiAssistant';

export default function App() {
  const [datasets, setDatasets] = useState<DatasetConfig[]>(defaultDatasets);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>('standard-hiring');
  const [activeTab, setActiveTab] = useState<string>('1-inspect');

  // Preprocessing Settings State
  const [prepConfig, setPrepConfig] = useState<PreprocessingConfig>({
    imputationStrategy: 'median',
    testSize: 0.2,
    randomState: 42,
    categoricalEncoding: 'ordinal',
    excludeOutliers: false,
    outlierThreshold: 1.25,
  });

  const currentDataset = useMemo(() => {
    return datasets.find((d) => d.id === selectedDatasetId) || datasets[0];
  }, [datasets, selectedDatasetId]);

  // Execute ML Pipeline
  const pipelineResult = useMemo(() => {
    // 1. Inspect Dataset
    const inspection = inspectDataset(
      currentDataset.rows,
      currentDataset.targetCol,
      currentDataset.predictorCols
    );

    // 2. Preprocess Data (Imputation + Categorical Encoding + Outlier Filtering)
    const { processedRows, logs, detectedOutliers, excludedOutlierIds } = preprocessDataset(
      currentDataset.rows,
      currentDataset.targetCol,
      prepConfig
    );

    // 3. Train / Test Split (Reproducible via seed)
    const { trainSet, testSet } = splitTrainTest(
      processedRows,
      prepConfig.testSize,
      prepConfig.randomState
    );

    // 4. Train Single-Feature Model (experience)
    const singleModelTrained = trainOLS(
      trainSet,
      ['experience'],
      'Single-Feature Linear Regression (Experience)'
    );

    // Train Multiple Linear Regression Model (experience, test_score, interview_score, education_encoded)
    const multiModelTrained = trainOLS(
      trainSet,
      ['experience', 'test_score', 'interview_score', 'education_encoded'],
      'Multiple Linear Regression (Full Candidate Profile)'
    );

    // 5. Evaluate Performance on Test Set
    const singleModelEval = evaluateModel(singleModelTrained, testSet);
    const multiModelEval = evaluateModel(multiModelTrained, testSet);

    // Generate python script matching current settings
    const pythonScript = generateExecutablePythonScript(
      prepConfig.imputationStrategy === 'drop' ? 'median' : prepConfig.imputationStrategy,
      prepConfig.testSize,
      prepConfig.randomState
    );

    return {
      inspection,
      processedRows,
      logs,
      detectedOutliers,
      excludedOutlierIds,
      trainCount: trainSet.length,
      testCount: testSet.length,
      singleModelEval,
      multiModelEval,
      pythonScript,
    };
  }, [currentDataset, prepConfig]);

  // Custom CSV Upload Handler
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      if (!text) return;

      const lines = text.trim().split('\n');
      if (lines.length < 2) return;

      const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
      const rows: DataRow[] = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map((v) => v.trim());
        const row: DataRow = { id: i, experience: null, test_score: null, interview_score: null, education_level: 'Bachelors', salary: 50000 };

        headers.forEach((h, idx) => {
          const valStr = values[idx];
          if (!valStr || valStr === 'NaN' || valStr === 'null' || valStr === '') {
            row[h] = null;
          } else {
            const num = parseFloat(valStr);
            row[h] = isNaN(num) ? valStr : num;
          }
        });

        rows.push(row);
      }

      const newDatasetId = `custom-${Date.now()}`;
      const newDataset: DatasetConfig = {
        id: newDatasetId,
        name: file.name.replace('.csv', '') + ' (Uploaded CSV)',
        description: `Uploaded dataset with ${rows.length} candidate rows.`,
        rows,
        targetCol: headers.find((h) => h.includes('salary') || h.includes('pay')) || headers[headers.length - 1],
        predictorCols: headers.filter((h) => !h.includes('salary') && !h.includes('id')),
      };

      setDatasets((prev) => [newDataset, ...prev]);
      setSelectedDatasetId(newDatasetId);
      setActiveTab('1-inspect');
    };

    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 flex flex-col font-sans selection:bg-sky-500/30 selection:text-sky-300">
      
      {/* Salvexia Header & Controls */}
      <Header
        datasets={datasets}
        selectedDatasetId={selectedDatasetId}
        onSelectDataset={setSelectedDatasetId}
        onRunPipeline={() => {
          setPrepConfig({ ...prepConfig });
        }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onFileUpload={handleFileUpload}
      />

      {/* Main Content Dashboard Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === '1-inspect' && (
          <DatasetInspector
            rows={currentDataset.rows}
            targetCol={currentDataset.targetCol}
            predictorCols={currentDataset.predictorCols}
            columnsMeta={pipelineResult.inspection.columnsMeta}
            duplicateCount={pipelineResult.inspection.duplicateRowsCount}
            correlations={pipelineResult.inspection.correlations}
            datasetName={currentDataset.name}
            datasetDescription={currentDataset.description}
            onNextStep={() => setActiveTab('2-prepare')}
          />
        )}

        {activeTab === '2-prepare' && (
          <DataPreparation
            config={prepConfig}
            onChangeConfig={setPrepConfig}
            processedRows={pipelineResult.processedRows}
            detectedOutliers={pipelineResult.detectedOutliers}
            excludedOutlierIds={pipelineResult.excludedOutlierIds}
            logs={pipelineResult.logs}
            trainCount={pipelineResult.trainCount}
            testCount={pipelineResult.testCount}
            onNextStep={() => setActiveTab('3-models')}
          />
        )}

        {activeTab === '3-models' && (
          <ModelBuilder
            singleModel={pipelineResult.singleModelEval}
            multiModel={pipelineResult.multiModelEval}
            onNextStep={() => setActiveTab('4-evaluate')}
          />
        )}

        {activeTab === '4-evaluate' && (
          <PerformanceEvaluator
            singleModel={pipelineResult.singleModelEval}
            multiModel={pipelineResult.multiModelEval}
            onNextStep={() => setActiveTab('5-export')}
          />
        )}

        {activeTab === '5-export' && (
          <ModelExporterAndPredictor
            singleModel={pipelineResult.singleModelEval}
            multiModel={pipelineResult.multiModelEval}
            pythonScript={pipelineResult.pythonScript}
          />
        )}

        {activeTab === 'python-code' && (
          <PythonCodeViewer code={pipelineResult.pythonScript} />
        )}

        {activeTab === 'ai-mentor' && (
          <AiAssistant
            datasetInfo={{
              name: currentDataset.name,
              rowsCount: currentDataset.rows.length,
              targetCol: currentDataset.targetCol,
            }}
            modelMetrics={{
              singleRMSE: pipelineResult.singleModelEval.rmse,
              singleR2: pipelineResult.singleModelEval.r2,
              multiRMSE: pipelineResult.multiModelEval.rmse,
              multiR2: pipelineResult.multiModelEval.r2,
            }}
          />
        )}
      </main>

      {/* Salvexia Footer */}
      <footer className="bg-[#0f172a] border-t border-slate-800 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="text-white font-semibold">Salvexia</span> • Project 2 Salary Prediction Machine Learning Pipeline
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500"></span> PyKernel Active</span>
            <span className="text-slate-700">|</span>
            <span>
              Author:{' '}
              <a
                href="https://ruben.substack.com/subscribe"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:text-sky-300 hover:underline font-medium"
              >
                Ruben Hassid
              </a>
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
