
import pandas as pd
import joblib

from pathlib import Path

from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report
)


# STEP 1: Load training and testing datasets
X_train = pd.read_csv("data/processed/X_train.csv")
X_test = pd.read_csv("data/processed/X_test.csv")

y_train = pd.read_csv("data/processed/y_train.csv").squeeze()
y_test = pd.read_csv("data/processed/y_test.csv").squeeze()

print("Datasets loaded successfully!")
print("Training records:", len(X_train))
print("Testing records:", len(X_test))


# STEP 2: Create the models
models = {
    "Decision Tree": DecisionTreeClassifier(
        random_state=42
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=200,
        random_state=42,
        n_jobs=-1
    )
}


# STEP 3: Create folder for saving models
Path("ml/models").mkdir(parents=True, exist_ok=True)

results = []


# STEP 4: Train and evaluate each model
for model_name, model in models.items():

    print("\n" + "=" * 50)
    print("TRAINING:", model_name)
    print("=" * 50)

    # Train model
    model.fit(X_train, y_train)

    print("Training completed!")

    # Predict test data
    y_pred = model.predict(X_test)

    # Calculate metrics
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    recall = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)

    # Display results
    print("\nACCURACY:", round(accuracy * 100, 2), "%")
    print("PRECISION:", round(precision, 3))
    print("RECALL:", round(recall, 3))
    print("F1 SCORE:", round(f1, 3))

    print("\nCONFUSION MATRIX")
    print(confusion_matrix(y_test, y_pred))

    print("\nCLASSIFICATION REPORT")
    print(classification_report(
        y_test,
        y_pred,
        target_names=["No Churn", "Churn"]
    ))

    # Save trained model
    filename = (
        model_name.lower().replace(" ", "_") + "_model.pkl"
    )

    joblib.dump(
        model,
        f"ml/models/{filename}"
    )

    print("Model saved:", filename)

    # Store metrics for comparison
    results.append({
        "Model": model_name,
        "Accuracy": round(accuracy * 100, 2),
        "Precision": round(precision, 3),
        "Recall": round(recall, 3),
        "F1 Score": round(f1, 3)
    })


# STEP 5: Compare all models
results.append({
    "Model": "Logistic Regression",
    "Accuracy": 80.70,
    "Precision": 0.66,
    "Recall": 0.57,
    "F1 Score": 0.61
})

comparison = pd.DataFrame(results)

print("\n" + "=" * 65)
print("FINAL MODEL COMPARISON")
print("=" * 65)

print(comparison.to_string(index=False))

# Save comparison results
comparison.to_csv(
    "data/processed/model_comparison.csv",
    index=False
)

print("\nComparison saved successfully!")
print("Location: data/processed/model_comparison.csv")
