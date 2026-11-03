export const generateExecutablePythonScript = (
  imputationStrategy: 'mean' | 'median' = 'median',
  testSize: number = 0.2,
  randomState: number = 42
) => `"""
=============================================================================
Salvexia - Project 2: Salary Prediction Model Pipeline
Author: Machine Learning Engineer (Ruben Hassid Project 2 Specification)
Target Variable: salary
Predictors: experience, test_score, interview_score, education_level
=============================================================================
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error, r2_score, mean_absolute_error
import joblib

# =============================================================================
# STEP 1: INSPECT THE DATASET
# =============================================================================
print("--- STEP 1: Inspecting Dataset ---")

# Standard Project 2 Salary Dataset
raw_data = {
    'experience': [None, None, 5, 2, 7, 3, 10, 11, 1, 4, 6, 8, 12, 15],
    'test_score': [8.0, 8.0, 6.0, 10.0, 9.0, 7.0, None, 7.0, 5.0, 8.5, 7.5, 9.0, 8.0, 9.5],
    'interview_score': [9.0, 6.0, 7.0, 10.0, 6.0, 10.0, 7.0, 8.0, 5.0, 7.5, 8.0, 9.0, 9.5, 9.0],
    'education_level': ['Bachelors', 'Bachelors', 'Masters', 'Bachelors', 'Masters', 'Bachelors', 'PhD', 'PhD', 'Bachelors', 'Masters', 'Masters', 'PhD', 'PhD', 'PhD'],
    'salary': [50000, 45000, 60000, 62000, 70000, 62000, 72000, 80000, 42000, 64000, 68000, 78000, 88000, 95000]
}

df = pd.DataFrame(raw_data)

print(f"Dataset Shape: {df.shape[0]} rows x {df.shape[1]} columns")
print("\\n1.1 Data Types & Non-Null Counts:")
print(df.info())

print("\\n1.2 Missing Value Breakdown:")
missing_vals = df.isnull().sum()
print(missing_vals[missing_vals > 0])

print("\\n1.3 Duplicate Rows:")
print(f"Duplicates count: {df.duplicated().sum()}")

print("\\n1.4 Summary Statistics:")
print(df.describe())


# =============================================================================
# STEP 2: PREPARE THE DATA
# =============================================================================
print("\\n--- STEP 2: Data Preparation ---")

# 2.1 Handle missing values
# Missing values present in 'experience' (2 missing) and 'test_score' (1 missing).
# Strategy: Fill numerical missing values with median to prevent outlier distortion.
impute_method = "${imputationStrategy}"

if impute_method == 'median':
    exp_fill = df['experience'].median()
    test_fill = df['test_score'].median()
else:
    exp_fill = df['experience'].mean()
    test_fill = df['test_score'].mean()

df['experience'] = df['experience'].fillna(exp_fill)
df['test_score'] = df['test_score'].fillna(test_fill)

print(f"Imputed missing values using {impute_method} strategy (exp_fill={exp_fill}, test_fill={test_fill})")

# 2.2 Encode categorical features ('education_level')
# Using Ordinal Encoding: Bachelors -> 1, Masters -> 2, PhD -> 3
education_mapping = {'Bachelors': 1, 'Masters': 2, 'PhD': 3}
df['education_encoded'] = df['education_level'].map(education_mapping)

print("Categorical feature 'education_level' ordinal encoded into 'education_encoded'")

# 2.3 Separate features (X) and salary target (y)
X_single = df[['experience']]  # Single predictor feature
X_multi = df[['experience', 'test_score', 'interview_score', 'education_encoded']] # Multiple features
y = df['salary']

# 2.4 Reproducible train/test split (test_size=${testSize}, random_state=${randomState})
X_single_train, X_single_test, y_train, y_test = train_test_split(
    X_single, y, test_size=${testSize}, random_state=${randomState}
)

X_multi_train, X_multi_test, _, _ = train_test_split(
    X_multi, y, test_size=${testSize}, random_state=${randomState}
)

print(f"Train set size: {len(y_train)} samples, Test set size: {len(y_test)} samples")


# =============================================================================
# STEP 3: BUILD REGRESSION MODELS
# =============================================================================
print("\\n--- STEP 3: Building Regression Models ---")

# 3.1 Single-Feature Linear Regression Model (experience -> salary)
model_single = LinearRegression()
model_single.fit(X_single_train, y_train)

print(f"Single-Feature Model Trained: Salary = {model_single.intercept_:.2f} + ({model_single.coef_[0]:.2f} * experience)")

# 3.2 Multiple Linear Regression Model
model_multi = LinearRegression()
model_multi.fit(X_multi_train, y_train)

print("Multiple Linear Regression Model Trained:")
print(f"Intercept: {model_multi.intercept_:.2f}")
for feat, coef in zip(X_multi.columns, model_multi.coef_):
    print(f"  Coefficient for {feat}: {coef:.2f}")


# =============================================================================
# STEP 4: EVALUATE PERFORMANCE
# =============================================================================
print("\\n--- STEP 4: Performance Evaluation on Test Set ---")

# Predictions on Test Set
y_pred_single = model_single.predict(X_single_test)
y_pred_multi = model_multi.predict(X_multi_test)

# Calculate RMSE & R2 for Single Feature Model
rmse_single = root_mean_squared_error(y_test, y_pred_single)
r2_single = r2_score(y_test, y_pred_single)
mae_single = mean_absolute_error(y_test, y_pred_single)

# Calculate RMSE & R2 for Multiple Feature Model
rmse_multi = root_mean_squared_error(y_test, y_pred_multi)
r2_multi = r2_score(y_test, y_pred_multi)
mae_multi = mean_absolute_error(y_test, y_pred_multi)

print("\\nModel Comparison Summary:")
print("---------------------------------------------------------")
print(f"Model 1 (Single Feature - Experience):")
print(f"  RMSE: \${rmse_single:,.2f}")
print(f"  R² Score: {r2_single:.4f}")
print(f"  MAE: \${mae_single:,.2f}")
print("---------------------------------------------------------")
print(f"Model 2 (Multiple Features - Exp, Test, Interview, Education):")
print(f"  RMSE: \${rmse_multi:,.2f}")
print(f"  R² Score: {r2_multi:.4f}")
print(f"  MAE: \${mae_multi:,.2f}")
print("---------------------------------------------------------")

print("\\nMetric Explanation:")
print("- RMSE (Root Mean Squared Error): Measures average magnitude of prediction error in USD.")
print("- R² (Coefficient of Determination): Measures proportion of salary variance explained by the model.")


# =============================================================================
# STEP 5: SELECT AND SAVE THE BEST MODEL
# =============================================================================
print("\\n--- STEP 5: Model Selection & Saving ---")

# Choose best model based on lower RMSE and higher R2
if rmse_multi <= rmse_single and r2_multi >= r2_single:
    best_model = model_multi
    best_model_name = "Multiple Linear Regression Model"
    is_multi = True
else:
    best_model = model_single
    best_model_name = "Single Feature Model"
    is_multi = False

print(f"Selected Best Model: {best_model_name}")

# Save the trained model using joblib
model_filename = 'salvexia_salary_model.joblib'
joblib.dump({
    'model': best_model,
    'education_mapping': education_mapping,
    'impute_exp': exp_fill,
    'impute_test': test_fill,
    'is_multi': is_multi
}, model_filename)

print(f"Successfully saved model object to '{model_filename}'")


# =============================================================================
# INFERENCE DEMO: LOADING SAVED MODEL & PREDICTING FOR NEW CANDIDATE
# =============================================================================
print("\\n--- DEMO: Loading Saved Model & Making Prediction ---")

# Load saved model dictionary
loaded_package = joblib.load(model_filename)
loaded_model = loaded_package['model']

# New Candidate Input:
# 5 Years Experience, 8.0 Test Score, 9.0 Interview Score, Masters Degree
new_candidate = {
    'experience': 5,
    'test_score': 8.0,
    'interview_score': 9.0,
    'education_level': 'Masters'
}

# Preprocess candidate input
cand_exp = new_candidate['experience']
cand_test = new_candidate['test_score']
cand_interview = new_candidate['interview_score']
cand_edu = loaded_package['education_mapping'].get(new_candidate['education_level'], 1)

input_df = pd.DataFrame([{
    'experience': cand_exp,
    'test_score': cand_test,
    'interview_score': cand_interview,
    'education_encoded': cand_edu
}])

predicted_salary = loaded_model.predict(input_df)[0]

print(f"New Candidate Profile: {new_candidate}")
print(f"--> Predicted Annual Salary: \${predicted_salary:,.2f}")
`;
