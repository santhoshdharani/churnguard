
from pathlib import Path

import joblib
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_curve,
    roc_auc_score
)

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from backend.database import (
    initialize_database,
    save_prediction,
    get_prediction_history
)


# ==================================================
# STEP 1: PROJECT PATHS
# ==================================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR / "ml" / "models" / "logistic_regression_model.pkl"
)

TRAINING_DATA_PATH = (
    BASE_DIR / "data" / "processed" / "X_train.csv"
)

CLEANED_DATA_PATH = (
    BASE_DIR / "data" / "processed" / "cleaned_customer_data.csv"
)

X_TEST_PATH = (
    BASE_DIR / "data" / "processed" / "X_test.csv"
)

Y_TEST_PATH = (
    BASE_DIR / "data" / "processed" / "y_test.csv"
)

# ==================================================
# STEP 2: LOAD TRAINED MODEL AND DATASET
# ==================================================

model = joblib.load(MODEL_PATH)

feature_columns = pd.read_csv(
    TRAINING_DATA_PATH,
    nrows=0
).columns.tolist()

cleaned_data = pd.read_csv(CLEANED_DATA_PATH)


categorical_columns = [
    "gender",
    "Partner",
    "Dependents",
    "PhoneService",
    "MultipleLines",
    "InternetService",
    "OnlineSecurity",
    "OnlineBackup",
    "DeviceProtection",
    "TechSupport",
    "StreamingTV",
    "StreamingMovies",
    "Contract",
    "PaperlessBilling",
    "PaymentMethod"
]


category_values = {
    column: sorted(
        cleaned_data[column].dropna().unique().tolist()
    )
    for column in categorical_columns
}


# ==================================================
# STEP 3: CREATE FASTAPI APPLICATION
# ==================================================

app = FastAPI(
    title="ChurnGuard API",
    description="Customer churn prediction using Machine Learning",
    version="1.0.0"
)


# Allow React frontend to communicate with backend

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# Initialize SQLite database AFTER creating FastAPI app

initialize_database()


# ==================================================
# STEP 4: CUSTOMER INPUT STRUCTURE
# ==================================================

class CustomerData(BaseModel):

    gender: str

    SeniorCitizen: int = Field(ge=0, le=1)

    Partner: str
    Dependents: str

    tenure: int = Field(ge=0, le=100)

    PhoneService: str
    MultipleLines: str
    InternetService: str

    OnlineSecurity: str
    OnlineBackup: str
    DeviceProtection: str
    TechSupport: str

    StreamingTV: str
    StreamingMovies: str

    Contract: str
    PaperlessBilling: str
    PaymentMethod: str

    MonthlyCharges: float = Field(ge=0)
    TotalCharges: float = Field(ge=0)


# ==================================================
# STEP 5: HOME ROUTE
# ==================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to ChurnGuard API",
        "status": "Running"
    }


# ==================================================
# STEP 6: HEALTH CHECK
# ==================================================

@app.get("/api/health")
def health_check():

    return {
        "status": "healthy",
        "model_loaded": model is not None
    }


# ==================================================
# STEP 7: DASHBOARD STATISTICS
# ==================================================

@app.get("/api/dashboard/stats")
def get_dashboard_stats():

    try:

        total_customers = len(cleaned_data)

        churned_customers = int(
            (cleaned_data["Churn"] == "Yes").sum()
        )

        retained_customers = int(
            (cleaned_data["Churn"] == "No").sum()
        )

        churn_rate = (
            (churned_customers / total_customers) * 100
            if total_customers > 0
            else 0
        )

        average_tenure = float(
            cleaned_data["tenure"].mean()
        )

        average_monthly_charges = float(
            cleaned_data["MonthlyCharges"].mean()
        )


        # Customer distribution

        churn_distribution = [
            {
                "name": "Churned",
                "value": churned_customers
            },
            {
                "name": "Retained",
                "value": retained_customers
            }
        ]


        # Churn rate by contract type

        contract_data = (
            cleaned_data.groupby("Contract")
            .agg(
                total=("Churn", "count"),
                churned=(
                    "Churn",
                    lambda values: (values == "Yes").sum()
                )
            )
            .reset_index()
        )

        contract_churn = []

        for _, row in contract_data.iterrows():

            rate = (
                (row["churned"] / row["total"]) * 100
                if row["total"] > 0
                else 0
            )

            contract_churn.append({
                "contract": str(row["Contract"]),
                "total": int(row["total"]),
                "churned": int(row["churned"]),
                "churn_rate": round(float(rate), 2)
            })


        # NEW: Churn rate by payment method

        payment_data = (
            cleaned_data.groupby("PaymentMethod")
            .agg(
                total=("Churn", "count"),
                churned=(
                    "Churn",
                    lambda values: (values == "Yes").sum()
                )
            )
            .reset_index()
        )

        payment_method_churn = []

        for _, row in payment_data.iterrows():

            rate = (
                (row["churned"] / row["total"]) * 100
                if row["total"] > 0
                else 0
            )

            payment_method_churn.append({
                "payment_method": str(row["PaymentMethod"]),
                "total": int(row["total"]),
                "churned": int(row["churned"]),
                "churn_rate": round(float(rate), 2)
            })


        return {
            "total_customers": int(total_customers),
            "churned_customers": churned_customers,
            "retained_customers": retained_customers,
            "churn_rate": round(float(churn_rate), 2),
            "average_tenure": round(average_tenure, 2),
            "average_monthly_charges": round(
                average_monthly_charges, 2
            ),
            "churn_distribution": churn_distribution,
            "contract_churn": contract_churn,
            "payment_method_churn": payment_method_churn
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# ==================================================
# STEP 8: MODEL PERFORMANCE
# ==================================================

@app.get("/api/model/performance")
def get_model_performance():

    try:

        comparison_path = (
            Path(__file__).resolve().parent.parent
            / "data"
            / "processed"
            / "model_comparison.csv"
        )

        if not comparison_path.exists():
            raise HTTPException(
                status_code=404,
                detail="Model comparison CSV not found."
            )

        df = pd.read_csv(comparison_path)

        def to_percentage(value):
            value = float(value)
            return round(value * 100 if value <= 1 else value, 2)

        models = []

        for _, row in df.iterrows():

            models.append({
                "model": row["Model"],
                "accuracy": to_percentage(row["Accuracy"]),
                "precision": to_percentage(row["Precision"]),
                "recall": to_percentage(row["Recall"]),
                "f1": to_percentage(row["F1 Score"])
            })

        return {
            "total_models": len(models),
            "models": models
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )



# ==================================================
# MODEL EVALUATION
# ==================================================

@app.get("/api/model/evaluation")
def get_model_evaluation():

    try:

        # Check whether test datasets exist

        if not X_TEST_PATH.exists():
            raise HTTPException(
                status_code=404,
                detail="X_test.csv not found."
            )

        if not Y_TEST_PATH.exists():
            raise HTTPException(
                status_code=404,
                detail="y_test.csv not found."
            )


        # Load test datasets

        X_test = pd.read_csv(X_TEST_PATH)

        y_test_df = pd.read_csv(Y_TEST_PATH)

        if y_test_df.empty or y_test_df.shape[1] == 0:
            raise HTTPException(
                status_code=400,
                detail="y_test.csv is empty."
            )

        y_true = pd.to_numeric(
            y_test_df.iloc[:, 0],
            errors="raise"
        ).astype(int)


        # Match test features with training feature columns

        X_test = X_test.reindex(
            columns=feature_columns,
            fill_value=0
        )


        # Generate predictions and probabilities

        y_pred = model.predict(X_test)

        y_probability = model.predict_proba(X_test)[:, 1]


        # Calculate evaluation metrics

        accuracy = accuracy_score(y_true, y_pred)

        precision = precision_score(
            y_true,
            y_pred,
            zero_division=0
        )

        recall = recall_score(
            y_true,
            y_pred,
            zero_division=0
        )

        f1 = f1_score(
            y_true,
            y_pred,
            zero_division=0
        )

        auc = roc_auc_score(
            y_true,
            y_probability
        )


        # Calculate confusion matrix

        tn, fp, fn, tp = confusion_matrix(
            y_true,
            y_pred,
            labels=[0, 1]
        ).ravel()


        # Calculate ROC curve

        fpr, tpr, thresholds = roc_curve(
            y_true,
            y_probability
        )

        roc_data = [
            {
                "fpr": round(float(x), 6),
                "tpr": round(float(y), 6)
            }
            for x, y in zip(fpr, tpr)
        ]


        # Return evaluation results

        return {
            "model": "Logistic Regression",

            "test_samples": len(y_true),

            "metrics": {
                "accuracy": round(float(accuracy * 100), 2),
                "precision": round(float(precision * 100), 2),
                "recall": round(float(recall * 100), 2),
                "f1": round(float(f1 * 100), 2),
                "auc": round(float(auc * 100), 2)
            },

            "confusion_matrix": {
                "true_negative": int(tn),
                "false_positive": int(fp),
                "false_negative": int(fn),
                "true_positive": int(tp)
            },

            "roc_curve": roc_data,

            "interpretation": {
                "accuracy": "Overall percentage of correct predictions.",
                "precision": "Percentage of predicted churners who actually churned.",
                "recall": "Percentage of actual churners correctly identified.",
                "f1": "Balance between precision and recall.",
                "auc": "Ability of the model to distinguish between churners and retained customers."
            }
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )



# ==================================================
# STEP 9: GET CUSTOMER RECORDS
# ==================================================

@app.get("/api/customers")
def get_customers(
    search: str = "",
    status: str = "All",
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0)
):

    try:

        filtered_data = cleaned_data.copy()


        # Search by customer ID

        if search.strip():

            filtered_data = filtered_data[
                filtered_data["customerID"]
                .astype(str)
                .str.contains(
                    search.strip(),
                    case=False,
                    na=False
                )
            ]


        # Filter by churn status

        if status in ["Yes", "No"]:

            filtered_data = filtered_data[
                filtered_data["Churn"] == status
            ]

        total = len(filtered_data)


        # Pagination

        page_data = filtered_data.iloc[
            offset:offset + limit
        ]


        columns = [
            "customerID",
            "gender",
            "tenure",
            "Contract",
            "InternetService",
            "MonthlyCharges",
            "Churn"
        ]

        customers = page_data[columns].to_dict(
            orient="records"
        )


        return {
            "total": total,
            "customers": customers,
            "limit": limit,
            "offset": offset
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# ==================================================
# STEP 10: CUSTOMER CHURN PREDICTION
# ==================================================

@app.post("/api/predict")
def predict_churn(customer: CustomerData):

    try:

        customer_dict = customer.model_dump()

        input_df = pd.DataFrame([customer_dict])


        # Validate categorical values

        for column in categorical_columns:

            value = input_df.loc[0, column]

            if value not in category_values[column]:

                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid value for {column}: {value}"
                )

            input_df[column] = pd.Categorical(
                input_df[column],
                categories=category_values[column]
            )


        # Encode categorical features

        input_df = pd.get_dummies(
            input_df,
            drop_first=True,
            dtype=int
        )


        # Match training feature columns

        input_df = input_df.reindex(
            columns=feature_columns,
            fill_value=0
        )


        # Predict churn

        prediction = int(
            model.predict(input_df)[0]
        )


        probability = float(
            model.predict_proba(input_df)[0][1]
        )


        churn_status = (
            "Yes" if prediction == 1 else "No"
        )

        churn_probability = round(
            probability * 100,
            2
        )


        # Save prediction in SQLite

        save_prediction(
            customer_id=None,
            gender=customer.gender,
            tenure=customer.tenure,
            contract=customer.Contract,
            monthly_charges=customer.MonthlyCharges,
            prediction=prediction,
            churn_status=churn_status,
            churn_probability=churn_probability
        )


        return {
            "prediction": prediction,
            "churn_status": churn_status,
            "churn_probability": churn_probability,
            "message": (
                "Customer is likely to churn"
                if prediction == 1
                else "Customer is unlikely to churn"
            ),
            "saved_to_history": True
        }

    except HTTPException:

        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# ==================================================
# STEP 11: PREDICTION HISTORY
# ==================================================

@app.get("/api/predictions/history")
def prediction_history(
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0)
):

    try:

        return get_prediction_history(
            limit=limit,
            offset=offset
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=str(error)
        )




# ==================================================
# STEP 12: MODEL EXPLAINABILITY
# ==================================================

@app.get("/api/model/explainability")
def get_model_explainability(
    limit: int = Query(default=15, ge=1, le=30)
):
    """Return Logistic Regression coefficients for the trained model."""
    try:
        # Find the Logistic Regression estimator, whether standalone or
        # stored inside the scikit-learn Pipeline.
        estimator = model

        if hasattr(model, "named_steps"):
            estimator = next(
                (
                    step for step in model.named_steps.values()
                    if hasattr(step, "coef_")
                ),
                None
            )

        if estimator is None or not hasattr(estimator, "coef_"):
            raise HTTPException(
                status_code=500,
                detail="The loaded model does not expose Logistic Regression coefficients."
            )

        coefficients = estimator.coef_[0]

        if len(coefficients) != len(feature_columns):
            raise HTTPException(
                status_code=500,
                detail="Model coefficients do not match the saved training feature columns."
            )

        features = []

        for feature_name, coefficient in zip(feature_columns, coefficients):
            value = float(coefficient)

            features.append({
                "feature": str(feature_name),
                "coefficient": round(value, 6),
                "strength": round(abs(value), 6),
                "impact": (
                    "Increases churn likelihood" if value > 0
                    else "Decreases churn likelihood" if value < 0
                    else "No measurable linear influence"
                ),
                "direction": (
                    "positive" if value > 0
                    else "negative" if value < 0
                    else "neutral"
                )
            })

        features.sort(
            key=lambda item: item["strength"],
            reverse=True
        )

        positive_features = sorted(
            [item for item in features if item["coefficient"] > 0],
            key=lambda item: item["strength"],
            reverse=True
        )[:limit]

        negative_features = sorted(
            [item for item in features if item["coefficient"] < 0],
            key=lambda item: item["strength"],
            reverse=True
        )[:limit]

        return {
            "model": "Logistic Regression",
            "total_features": len(features),
            "features": features[:limit],
            "positive_influence": positive_features,
            "negative_influence": negative_features,
            "interpretation_note": (
                "These coefficients describe associations learned by the "
                "Logistic Regression model, not proof of causation. Positive "
                "values increase predicted churn log-odds; negative values "
                "decrease them. With StandardScaler, coefficient magnitudes "
                "are on the standardized feature scale. One-hot encoded "
                "categories are interpreted relative to their omitted "
                "reference category."
            )
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# ==================================================
# STEP 13: STARTUP INFORMATION
# ==================================================

print("ChurnGuard model loaded successfully!")

print(
    "Number of expected features:",
    len(feature_columns)
)

print("ChurnGuard API routes registered successfully!")
