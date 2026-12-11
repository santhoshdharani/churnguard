
import { useState } from "react";

import {
  BrainCircuit,
  User,
  CreditCard,
  Wifi,
  ShieldCheck,
  Activity,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
  RotateCcw,
  TrendingUp,
  Lightbulb,
  History,
} from "lucide-react";

import { predictChurn } from "../services/api";
import "./Prediction.css";

const initialForm = {
  gender: "Male",
  SeniorCitizen: 0,
  Partner: "No",
  Dependents: "No",
  tenure: 12,
  PhoneService: "Yes",
  MultipleLines: "No",
  InternetService: "Fiber optic",
  OnlineSecurity: "No",
  OnlineBackup: "No",
  DeviceProtection: "No",
  TechSupport: "No",
  StreamingTV: "No",
  StreamingMovies: "No",
  Contract: "Month-to-month",
  PaperlessBilling: "Yes",
  PaymentMethod: "Electronic check",
  MonthlyCharges: 80,
  TotalCharges: 960,
};

function getRiskLevel(probability) {
  if (probability < 30) {
    return {
      label: "Low Risk",
      className: "risk-low",
      description: "This customer has a relatively low estimated churn probability.",
    };
  }

  if (probability <= 60) {
    return {
      label: "Medium Risk",
      className: "risk-medium",
      description: "This customer has a moderate estimated churn probability.",
    };
  }

  return {
    label: "High Risk",
    className: "risk-high",
    description: "This customer has a high estimated churn probability.",
  };
}

function getRecommendations(form, probability) {
  const recommendations = [];

  if (probability > 60) {
    recommendations.push(
      "Contact the customer proactively and understand their concerns."
    );
  } else if (probability >= 30) {
    recommendations.push(
      "Monitor customer satisfaction and consider a personalized retention offer."
    );
  } else {
    recommendations.push(
      "Continue regular engagement to maintain customer satisfaction."
    );
  }

  if (form.Contract === "Month-to-month") {
    recommendations.push(
      "Offer an attractive one-year or two-year contract option."
    );
  }

  if (form.PaymentMethod === "Electronic check") {
    recommendations.push(
      "Consider offering incentives for automatic payment methods."
    );
  }

  if (form.TechSupport === "No" && form.InternetService !== "No") {
    recommendations.push(
      "Consider offering technical support to improve the service experience."
    );
  }

  if (form.OnlineSecurity === "No" && form.InternetService !== "No") {
    recommendations.push(
      "Introduce online security services if they match the customer's needs."
    );
  }

  if (form.tenure < 12) {
    recommendations.push(
      "Provide additional onboarding support for this newer customer."
    );
  }

  return recommendations.slice(0, 4);
}

function Prediction() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        name === "SeniorCitizen" ||
        name === "tenure" ||
        name === "MonthlyCharges" ||
        name === "TotalCharges"
          ? Number(value)
          : value,
    }));

    setResult(null);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const prediction = await predictChurn(form);
      setResult(prediction);
    } catch (err) {
      setError(err.message || "Unable to predict customer churn.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setResult(null);
    setError("");
  };

  const renderSelect = (name, label, options) => (
    <div className="form-group" key={name}>
      <label htmlFor={name}>{label}</label>

      <select
        id={name}
        name={name}
        value={form[name]}
        onChange={updateField}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const renderInput = (name, label, type, min, max, step = 1) => (
    <div className="form-group" key={name}>
      <label htmlFor={name}>{label}</label>

      <input
        id={name}
        type={type}
        name={name}
        value={form[name]}
        onChange={updateField}
        min={min}
        max={max}
        step={step}
        required
      />
    </div>
  );

  const probability = result
    ? Math.min(
        100,
        Math.max(0, Number(result.churn_probability) || 0)
      )
    : 0;

  const risk = result ? getRiskLevel(probability) : null;

  const recommendations = result
    ? getRecommendations(form, probability)
    : [];

  return (
    <div className="prediction-page">
      <div className="page-heading">
        <div>
          <h1>Customer Churn Prediction</h1>
          <p>
            Enter customer information to predict the likelihood of churn
            using machine learning.
          </p>
        </div>

        <div className="prediction-model-tag">
          <BrainCircuit size={17} />
          Logistic Regression
        </div>
      </div>

      <div className="prediction-layout">
        <form className="prediction-form" onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="section-title">
              <User size={19} />
              <div>
                <h3>Personal Information</h3>
                <p>Basic customer details</p>
              </div>
            </div>

            <div className="form-grid">
              {renderSelect("gender", "Gender", [
                { value: "Male", label: "Male" },
                { value: "Female", label: "Female" },
              ])}

              {renderSelect("SeniorCitizen", "Senior Citizen", [
                { value: 0, label: "No" },
                { value: 1, label: "Yes" },
              ])}

              {renderSelect("Partner", "Has Partner?", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
              ])}

              {renderSelect("Dependents", "Has Dependents?", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
              ])}
            </div>
          </div>

          <div className="form-section">
            <div className="section-title">
              <Activity size={19} />
              <div>
                <h3>Service Information</h3>
                <p>Services used by the customer</p>
              </div>
            </div>

            <div className="form-grid">
              {renderInput("tenure", "Tenure (months)", "number", 0, 100)}

              {renderSelect("PhoneService", "Phone Service", [
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ])}

              {renderSelect("MultipleLines", "Multiple Lines", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No phone service",
                  label: "No phone service",
                },
              ])}

              {renderSelect("InternetService", "Internet Service", [
                { value: "DSL", label: "DSL" },
                { value: "Fiber optic", label: "Fiber optic" },
                { value: "No", label: "No Internet" },
              ])}

              {renderSelect("OnlineSecurity", "Online Security", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}

              {renderSelect("OnlineBackup", "Online Backup", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}

              {renderSelect("DeviceProtection", "Device Protection", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}

              {renderSelect("TechSupport", "Tech Support", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}

              {renderSelect("StreamingTV", "Streaming TV", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}

              {renderSelect("StreamingMovies", "Streaming Movies", [
                { value: "No", label: "No" },
                { value: "Yes", label: "Yes" },
                {
                  value: "No internet service",
                  label: "No internet service",
                },
              ])}
            </div>
          </div>

          <div className="form-section">
            <div className="section-title">
              <CreditCard size={19} />
              <div>
                <h3>Billing Information</h3>
                <p>Contract and payment details</p>
              </div>
            </div>

            <div className="form-grid">
              {renderSelect("Contract", "Contract Type", [
                {
                  value: "Month-to-month",
                  label: "Month-to-month",
                },
                { value: "One year", label: "One year" },
                { value: "Two year", label: "Two year" },
              ])}

              {renderSelect("PaperlessBilling", "Paperless Billing", [
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ])}

              {renderSelect("PaymentMethod", "Payment Method", [
                {
                  value: "Electronic check",
                  label: "Electronic check",
                },
                {
                  value: "Mailed check",
                  label: "Mailed check",
                },
                {
                  value: "Bank transfer (automatic)",
                  label: "Bank transfer (automatic)",
                },
                {
                  value: "Credit card (automatic)",
                  label: "Credit card (automatic)",
                },
              ])}

              {renderInput(
                "MonthlyCharges",
                "Monthly Charges",
                "number",
                0,
                undefined,
                0.01
              )}

              {renderInput(
                "TotalCharges",
                "Total Charges",
                "number",
                0,
                undefined,
                0.01
              )}
            </div>
          </div>

          <div className="prediction-actions">
            <button
              type="button"
              className="reset-button"
              onClick={handleReset}
              disabled={loading}
            >
              <RotateCcw size={17} />
              Reset
            </button>

            <button
              type="submit"
              className="predict-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle className="spin" size={18} />
                  Predicting...
                </>
              ) : (
                <>
                  <BrainCircuit size={18} />
                  Predict Churn
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="prediction-error">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}
        </form>

        <aside className="prediction-result-panel">
          <div className="result-heading">
            <div className="result-heading-icon">
              <BrainCircuit size={21} />
            </div>

            <div>
              <h3>Prediction Result</h3>
              <p>AI-powered customer analysis</p>
            </div>
          </div>

          {!result && !loading && (
            <div className="empty-result">
              <div className="empty-result-icon">
                <Wifi size={34} />
              </div>

              <h3>Ready to Analyze</h3>

              <p>
                Enter the customer details and click Predict Churn to
                receive a machine learning prediction.
              </p>
            </div>
          )}

          {loading && (
            <div className="empty-result">
              <LoaderCircle className="spin loading-icon" size={40} />
              <h3>Analyzing Customer...</h3>
              <p>Your ML model is processing the customer information.</p>
            </div>
          )}

          {result && (
            <div className="result-content">
              <div
                className={`result-status ${
                  result.prediction === 1 ? "high-risk" : "low-risk"
                }`}
              >
                {result.prediction === 1 ? (
                  <AlertCircle size={27} />
                ) : (
                  <CheckCircle size={27} />
                )}

                <div>
                  <span>Model Prediction</span>
                  <h2>
                    {result.churn_status === "Yes"
                      ? "Likely to Churn"
                      : "Unlikely to Churn"}
                  </h2>
                </div>
              </div>

              <div className={`risk-level-card ${risk.className}`}>
                <div>
                  <span>Customer Risk Classification</span>
                  <h3>{risk.label}</h3>
                </div>

                <TrendingUp size={23} />
              </div>

              <div className="probability-card">
                <span>Churn Probability</span>

                <h1>{probability.toFixed(2)}%</h1>

                <div className="probability-track">
                  <div
                    className={`probability-fill ${risk.className}-fill`}
                    style={{ width: `${probability}%` }}
                  />
                </div>

                <div className="probability-labels">
                  <span>0% Risk</span>
                  <span>100% Risk</span>
                </div>

                <p className="risk-description">{risk.description}</p>
              </div>

              <div className="risk-scale">
                <div>
                  <span className="risk-dot low-dot" />
                  Low: 0–29%
                </div>

                <div>
                  <span className="risk-dot medium-dot" />
                  Medium: 30–60%
                </div>

                <div>
                  <span className="risk-dot high-dot" />
                  High: Above 60%
                </div>
              </div>

              <div className="result-message">
                {result.prediction === 1 ? (
                  <AlertCircle size={19} />
                ) : (
                  <CheckCircle size={19} />
                )}

                <p>
                  {result.message ||
                    "Prediction completed successfully."}
                </p>
              </div>

              <div className="recommendation-card">
                <div className="recommendation-heading">
                  <Lightbulb size={20} />
                  <h3>Retention Recommendations</h3>
                </div>

                <ul>
                  {recommendations.map((recommendation, index) => (
                    <li key={index}>{recommendation}</li>
                  ))}
                </ul>
              </div>

              {result.saved_to_history && (
                <div className="history-saved-message">
                  <CheckCircle size={17} />
                  <span>Prediction successfully saved to history.</span>
                </div>
              )}

              <button
                className="another-prediction"
                onClick={handleReset}
                type="button"
              >
                <RotateCcw size={16} />
                New Prediction
              </button>
            </div>
          )}

          <div className="model-info">
            <ShieldCheck size={18} />

            <div>
              <strong>Model Information</strong>
              <span>Logistic Regression · Accuracy 80.70%</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Prediction;
