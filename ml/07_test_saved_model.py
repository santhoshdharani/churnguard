
import pandas as pd
import joblib

# STEP 1: Load the saved model
model = joblib.load(
    "ml/models/logistic_regression_model.pkl"
)

print("Saved Logistic Regression model loaded!")


# STEP 2: Load test data
X_test = pd.read_csv("data/processed/X_test.csv")
y_test = pd.read_csv("data/processed/y_test.csv").squeeze()

# Select first 10 customer records
sample_customers = X_test.head(10)
actual_values = y_test.head(10)


# STEP 3: Predict churn
predictions = model.predict(sample_customers)

# Get churn probabilities
probabilities = model.predict_proba(sample_customers)[:, 1]


# STEP 4: Display results
results = pd.DataFrame({
    "Actual Churn": actual_values.values,
    "Predicted Churn": predictions,
    "Churn Probability (%)": (
        probabilities * 100
    ).round(2)
})

results["Actual Churn"] = results["Actual Churn"].map({
    0: "No",
    1: "Yes"
})

results["Predicted Churn"] = results["Predicted Churn"].map({
    0: "No",
    1: "Yes"
})

print("\nCUSTOMER PREDICTION RESULTS")
print(results.to_string(index=False))

print("\nSaved model prediction test completed!")
