import { DataRow, DatasetConfig } from '../types';

// Primary Standard Salary Prediction Dataset (Project 2 standard dataset)
export const standardSalaryDataset: DataRow[] = [
  { id: 1, experience: null, test_score: 8.0, interview_score: 9.0, education_level: 'Bachelors', salary: 50000 },
  { id: 2, experience: null, test_score: 8.0, interview_score: 6.0, education_level: 'Bachelors', salary: 45000 },
  { id: 3, experience: 5, test_score: 6.0, interview_score: 7.0, education_level: 'Masters', salary: 60000 },
  { id: 4, experience: 2, test_score: 10.0, interview_score: 10.0, education_level: 'Bachelors', salary: 62000 },
  { id: 5, experience: 7, test_score: 9.0, interview_score: 6.0, education_level: 'Masters', salary: 70000 },
  { id: 6, experience: 3, test_score: 7.0, interview_score: 10.0, education_level: 'Bachelors', salary: 62000 },
  { id: 7, experience: 10, test_score: null, interview_score: 7.0, education_level: 'PhD', salary: 72000 },
  { id: 8, experience: 11, test_score: 7.0, interview_score: 8.0, education_level: 'PhD', salary: 80000 },
  { id: 9, experience: 1, test_score: 5.0, interview_score: 5.0, education_level: 'Bachelors', salary: 42000 },
  { id: 10, experience: 4, test_score: 8.5, interview_score: 7.5, education_level: 'Masters', salary: 64000 },
  { id: 11, experience: 6, test_score: 7.5, interview_score: 8.0, education_level: 'Masters', salary: 68000 },
  { id: 12, experience: 8, test_score: 9.0, interview_score: 9.0, education_level: 'PhD', salary: 78000 },
  { id: 13, experience: 12, test_score: 8.0, interview_score: 9.5, education_level: 'PhD', salary: 88000 },
  { id: 14, experience: 15, test_score: 9.5, interview_score: 9.0, education_level: 'PhD', salary: 95000 },
];

export const techIndustryDataset: DataRow[] = [
  { id: 1, experience: 1, test_score: 6.0, interview_score: 6.0, education_level: 'Bachelors', salary: 55000 },
  { id: 2, experience: 2, test_score: 7.0, interview_score: 6.5, education_level: 'Bachelors', salary: 60000 },
  { id: 3, experience: null, test_score: 8.0, interview_score: 7.0, education_level: 'Masters', salary: 68000 },
  { id: 4, experience: 3, test_score: 9.0, interview_score: 8.5, education_level: 'Bachelors', salary: 72000 },
  { id: 5, experience: 4, test_score: 7.5, interview_score: 8.0, education_level: 'Masters', salary: 78000 },
  { id: 6, experience: 5, test_score: null, interview_score: 9.0, education_level: 'Masters', salary: 84000 },
  { id: 7, experience: 6, test_score: 8.5, interview_score: 7.5, education_level: 'Bachelors', salary: 88000 },
  { id: 8, experience: 7, test_score: 9.5, interview_score: 9.0, education_level: 'PhD', salary: 96000 },
  { id: 9, experience: 8, test_score: 8.0, interview_score: 8.5, education_level: 'Masters', salary: 102000 },
  { id: 10, experience: 10, test_score: 9.0, interview_score: 9.5, education_level: 'PhD', salary: 115000 },
  { id: 11, experience: null, test_score: 7.0, interview_score: 7.0, education_level: 'Bachelors', salary: 62000 },
  { id: 12, experience: 12, test_score: 8.5, interview_score: 9.0, education_level: 'PhD', salary: 130000 },
];

export const defaultDatasets: DatasetConfig[] = [
  {
    id: 'standard-hiring',
    name: 'Standard Hiring & Salary Dataset (Project 2)',
    description: '14 candidate records with experience (yrs), test_score, interview_score, education_level, and salary ($). Includes missing values in experience and test_score.',
    rows: standardSalaryDataset,
    targetCol: 'salary',
    predictorCols: ['experience', 'test_score', 'interview_score', 'education_level'],
  },
  {
    id: 'tech-industry',
    name: 'Tech Industry Software Salary Dataset',
    description: 'Software engineering candidate dataset for predicting compensation using experience, technical test score, leadership interview rating, and degree.',
    rows: techIndustryDataset,
    targetCol: 'salary',
    predictorCols: ['experience', 'test_score', 'interview_score', 'education_level'],
  },
];
