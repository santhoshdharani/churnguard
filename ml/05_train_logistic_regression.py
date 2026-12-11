
import pandas as pd
import joblib

from pathlib import Path

from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    classification_report
)


# STEP 1: Load training and testing datasets
X_train = pd.read_csv("data/processed/X_train.csv")
X_test = pd.read_csv("data/processed/X_test.csv")

y_train = pd.read_csv("data/processed/y_train.csv").squeeze()
y_test = pd.read_csv("data/processed/y_test.csv").squeeze()

print("Datasets loaded successfully!")
print("Training shape:", X_train.shape)
print("Testing shape:", X_test.shape)


# STEP 2: Create a machine learning pipeline
model = Pipeline([
    ("scaler", StandardScaler()),
    ("classifier", LogisticRegression(
        max_iter=3000,
        random_state=42
    ))
])


# STEP 3: Train the model
print("\nTraining Logistic Regression model...")

model.fit(X_train, y_train)

print("Model training completed!")


# STEP 4: Predict test data
y_pred = model.predict(X_test)


# STEP 5: Calculate accuracy
accuracy = accuracy_score(y_test, y_pred)

print("\nMODEL ACCURACY")
print("Accuracy:", round(accuracy * 100, 2), "%")


# STEP 6: Display confusion matrix
print("\nCONFUSION MATRIX")
cm = confusion_matrix(y_test, y_pred)
print(cm)


# STEP 7: Display classification report
print("\nCLASSIFICATION REPORT")
print(classification_report(
    y_test,
    y_pred,
    target_names=["No Churn", "Churn"]
))


# STEP 8: Save complete pipeline
Path("ml/models").mkdir(parents=True, exist_ok=True)

joblib.dump(
    model,
    "ml/models/logistic_regression_model.pkl"
)

print("\nTrained model pipeline saved successfully!")
print("Location: ml/models/logistic_regression_model.pkl")
