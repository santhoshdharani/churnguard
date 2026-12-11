
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  BrainCircuit,
  TrendingUp,
  TrendingDown,
  Lightbulb,
  RefreshCw,
  Info,
  Activity,
  ShieldCheck,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";

import { fetchModelExplainability } from "../services/api";
import "./Explainability.css";

// Simple business explanations for important model features
const featureDescriptions = {
  tenure:
    "How long the customer has been using the service. Longer tenure has a negative coefficient in this model.",
  MonthlyCharges:
    "The amount the customer pays every month for the service.",
  TotalCharges:
    "The total amount charged to the customer over their subscription.",
  "InternetService_Fiber optic":
    "Indicates whether the customer uses a fiber-optic internet connection.",
  "Contract_Two year":
    "Indicates whether the customer has a two-year subscription contract.",
  "Contract_One year":
    "Indicates whether the customer has a one-year subscription contract.",
  "PaymentMethod_Electronic check":
    "Indicates whether the customer pays using an electronic check.",
  "OnlineSecurity_Yes":
    "Indicates whether the customer has subscribed to online security.",
  "TechSupport_Yes":
    "Indicates whether the customer has subscribed to technical support.",
  "Dependents_Yes":
    "Indicates whether the customer has dependents.",
  "PaperlessBilling_Yes":
    "Indicates whether the customer uses paperless billing.",
  "StreamingTV_Yes":
    "Indicates whether the customer has a streaming TV service.",
  "StreamingMovies_Yes":
    "Indicates whether the customer has a streaming movie service.",
  "MultipleLines_Yes":
    "Indicates whether the customer has multiple telephone lines.",
  "InternetService_No":
    "Indicates whether the customer does not use an internet service.",
};

function Explainability() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadExplainability = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      // Fetch all 30 model features instead of only the top 15
      const response = await fetchModelExplainability(30);
      setData(response);
    } catch (err) {
      console.error("Explainability error:", err);
      setError(err.message || "Unable to load model explainability.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExplainability();
  }, [loadExplainability]);

  const allFeatures = useMemo(() => {
    if (!data) return [];

    const source = Array.isArray(data.features) ? data.features : [];

    return source
      .map((item) => {
        const coefficient = Number(
          item.coefficient ?? item.coef ?? 0
        );

        const name =
          item.feature ??
          item.feature_name ??
          item.name ??
          "Unknown feature";

        return {
          name,
          coefficient,
          strength: Math.abs(coefficient),
          meaning:
            featureDescriptions[name] ||
            "This feature contributes to the model's churn prediction.",
        };
      })
      .filter((item) => Number.isFinite(item.coefficient))
      .sort((a, b) => b.strength - a.strength);
  }, [data]);

  const positiveFeatures = useMemo(
    () =>
      allFeatures
        .filter((item) => item.coefficient > 0)
        .sort((a, b) => b.coefficient - a.coefficient),
    [allFeatures]
  );

  const negativeFeatures = useMemo(
    () =>
      allFeatures
        .filter((item) => item.coefficient < 0)
        .sort((a, b) => a.coefficient - b.coefficient),
    [allFeatures]
  );

  const topFeatures = allFeatures.slice(0, 5);

  const positiveChartData = positiveFeatures.slice(0, 8);
  const negativeChartData = negativeFeatures.slice(0, 8);

  const formatCoefficient = (value) => Number(value).toFixed(4);

  if (loading) {
    return (
      <div className="explainability-page">
        <p>Loading model explainability...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="explainability-page">
        <div className="page-heading">
          <div>
            <h1>Model Explainability</h1>
            <p>Understand which features influence churn predictions.</p>
          </div>

          <button
            className="explainability-refresh"
            onClick={loadExplainability}
            type="button"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>

        <div className="explainability-error">{error}</div>
      </div>
    );
  }

  if (!allFeatures.length) {
    return (
      <div className="explainability-page">
        <div className="page-heading">
          <div>
            <h1>Model Explainability</h1>
            <p>Understand which features influence churn predictions.</p>
          </div>
        </div>

        <div className="explainability-error">
          No feature coefficient data was returned by the backend.
        </div>
      </div>
    );
  }

  return (
    <div className="explainability-page">
      {/* PAGE HEADER */}
      <div className="page-heading">
        <div>
          <h1>Model Explainability</h1>
          <p>
            Understand how customer features influence the churn
            prediction model.
          </p>
        </div>

        <div className="explainability-header-actions">
          <div className="explainability-tag">
            <BrainCircuit size={17} />
            AI Model Insights
          </div>

          <button
            className="explainability-refresh"
            onClick={loadExplainability}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <section className="explainability-stats">
        <div className="explainability-stat-card">
          <div className="explainability-stat-top">
            <span>Total Features</span>
            <div className="explainability-icon blue">
              <Activity size={20} />
            </div>
          </div>
          <h2>{data.total_features ?? allFeatures.length}</h2>
          <p>Features used by the trained model</p>
        </div>

        <div className="explainability-stat-card">
          <div className="explainability-stat-top">
            <span>Positive Influences</span>
            <div className="explainability-icon red">
              <TrendingUp size={20} />
            </div>
          </div>
          <h2>{positiveFeatures.length}</h2>
          <p>Positive model coefficients</p>
        </div>

        <div className="explainability-stat-card">
          <div className="explainability-stat-top">
            <span>Negative Influences</span>
            <div className="explainability-icon green">
              <TrendingDown size={20} />
            </div>
          </div>
          <h2>{negativeFeatures.length}</h2>
          <p>Negative model coefficients</p>
        </div>

        <div className="explainability-stat-card">
          <div className="explainability-stat-top">
            <span>Strongest Feature</span>
            <div className="explainability-icon purple">
              <Lightbulb size={20} />
            </div>
          </div>
          <h2 className="strongest-feature">
            {topFeatures[0]?.name || "-"}
          </h2>
          <p>Highest absolute coefficient</p>
        </div>
      </section>

      {/* TOP FIVE FEATURES */}
      <section className="explainability-card">
        <div className="explainability-card-heading">
          <div>
            <h3>Top 5 Influential Features</h3>
            <p>Ranked by absolute coefficient strength</p>
          </div>
          <Lightbulb size={23} color="#3978e8" />
        </div>

        <div className="top-feature-list">
          {topFeatures.map((feature, index) => (
            <div className="top-feature-item" key={feature.name}>
              <div className="feature-rank">{index + 1}</div>

              <div className="feature-information">
                <strong>{feature.name}</strong>
                <span>{feature.meaning}</span>
                <span>
                  {feature.coefficient > 0
                    ? "Associated with increased churn log-odds"
                    : "Associated with decreased churn log-odds"}
                </span>
              </div>

              <div
                className={`feature-coefficient ${
                  feature.coefficient > 0 ? "positive" : "negative"
                }`}
              >
                {feature.coefficient > 0 ? "+" : ""}
                {formatCoefficient(feature.coefficient)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* POSITIVE AND NEGATIVE INFLUENCE CHARTS */}
      <div className="influence-chart-grid">
        <section className="explainability-card">
          <div className="explainability-card-heading">
            <div>
              <h3>Features Increasing Churn Log-Odds</h3>
              <p>Positive model coefficients</p>
            </div>
            <TrendingUp size={22} color="#dc5555" />
          </div>

          {positiveChartData.length ? (
            <div className="influence-chart">
              <ResponsiveContainer width="100%" height={330}>
                <BarChart
                  data={positiveChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e8edf5"
                  />

                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8490a3", fontSize: 10 }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={125}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#536176", fontSize: 10 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCoefficient(value),
                      "Coefficient",
                    ]}
                  />

                  <Bar dataKey="coefficient" radius={[0, 5, 5, 0]}>
                    {positiveChartData.map((item) => (
                      <Cell key={item.name} fill="#dc6666" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="no-feature-message">
              No positive coefficients found.
            </p>
          )}
        </section>

        <section className="explainability-card">
          <div className="explainability-card-heading">
            <div>
              <h3>Features Decreasing Churn Log-Odds</h3>
              <p>Negative model coefficients</p>
            </div>
            <TrendingDown size={22} color="#20a46b" />
          </div>

          {negativeChartData.length ? (
            <div className="influence-chart">
              <ResponsiveContainer width="100%" height={330}>
                <BarChart
                  data={negativeChartData}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 15, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e8edf5"
                  />

                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#8490a3", fontSize: 10 }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={125}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#536176", fontSize: 10 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCoefficient(value),
                      "Coefficient",
                    ]}
                  />

                  <ReferenceLine x={0} stroke="#9aa5b5" />

                  <Bar dataKey="coefficient" radius={[5, 0, 0, 5]}>
                    {negativeChartData.map((item) => (
                      <Cell key={item.name} fill="#20a46b" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="no-feature-message">
              No negative coefficients found.
            </p>
          )}
        </section>
      </div>

      {/* FEATURE BUSINESS INTERPRETATION */}
      <section className="explainability-card">
        <div className="explainability-card-heading">
          <div>
            <h3>Understanding Important Customer Features</h3>
            <p>Business meaning of the five strongest model features</p>
          </div>
          <ShieldCheck size={23} color="#3978e8" />
        </div>

        <div className="feature-meaning-grid">
          {topFeatures.map((feature) => (
            <div className="feature-meaning-card" key={feature.name}>
              <h4>{feature.name}</h4>
              <p>{feature.meaning}</p>
              <span
                className={
                  feature.coefficient > 0
                    ? "meaning-positive"
                    : "meaning-negative"
                }
              >
                {feature.coefficient > 0
                  ? "Positive coefficient"
                  : "Negative coefficient"}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* COMPLETE FEATURE TABLE */}
      <section className="explainability-card">
        <div className="explainability-card-heading">
          <div>
            <h3>Feature Coefficient Details</h3>
            <p>
              All {allFeatures.length} returned feature coefficients from
              the trained Logistic Regression model
            </p>
          </div>
        </div>

        <div className="explainability-table-wrapper">
          <table className="explainability-table">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Coefficient</th>
                <th>Direction</th>
                <th>Strength</th>
              </tr>
            </thead>

            <tbody>
              {allFeatures.map((feature) => (
                <tr key={feature.name}>
                  <td>
                    <strong>{feature.name}</strong>
                  </td>

                  <td>
                    {feature.coefficient > 0 ? "+" : ""}
                    {formatCoefficient(feature.coefficient)}
                  </td>

                  <td>
                    <span
                      className={`influence-label ${
                        feature.coefficient > 0
                          ? "influence-positive"
                          : "influence-negative"
                      }`}
                    >
                      {feature.coefficient > 0
                        ? "Increases"
                        : feature.coefficient < 0
                        ? "Decreases"
                        : "Neutral"}
                    </span>
                  </td>

                  <td>{formatCoefficient(feature.strength)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* EXPLANATION NOTE */}
      <section className="explainability-note">
        <div className="explainability-note-icon">
          <Info size={20} />
        </div>

        <div>
          <strong>How to interpret these results</strong>

          <p>
            Positive coefficients are associated with increased churn
            log-odds, while negative coefficients are associated with
            decreased churn log-odds. Larger absolute values indicate
            stronger model coefficients. These are learned associations,
            not proof that a feature causes a customer to leave.
          </p>

          <p>
            The model uses standardized numerical features. Categorical
            features are represented using one-hot encoding, so their
            coefficients are relative to the omitted reference category.
            Coefficients describe the model's learned relationships, not
            an individual customer's guaranteed reason for leaving.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Explainability;
