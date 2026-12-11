
import { useCallback, useEffect, useState } from "react";

import {
  Award,
  BrainCircuit,
  Target,
  TrendingUp,
  Activity,
  BarChart3,
  RefreshCw,
  Gauge,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from "recharts";

import {
  fetchModelEvaluation,
} from "../services/api";

import API from "../services/api";
import "./ModelPerformance.css";

function ModelPerformance() {
  const [modelData, setModelData] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPerformance = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [performanceResponse, evaluationResponse] =
        await Promise.all([
          API.get("/api/model/performance"),
          fetchModelEvaluation(),
        ]);

      setModelData(performanceResponse.data.models || []);
      setEvaluation(evaluationResponse);
    } catch (err) {
      console.error("Model performance error:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to load model performance. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPerformance();
  }, [loadPerformance]);

  const getBestModel = (metric) => {
    if (modelData.length === 0) return null;

    return modelData.reduce((best, current) =>
      current[metric] > best[metric] ? current : best
    );
  };

  const bestAccuracy = getBestModel("accuracy");
  const bestPrecision = getBestModel("precision");
  const bestRecall = getBestModel("recall");
  const bestF1 = getBestModel("f1");

  const metricCards = [
    {
      title: "Best Accuracy",
      value: bestAccuracy ? `${bestAccuracy.accuracy.toFixed(2)}%` : "-",
      description: bestAccuracy?.model || "-",
      icon: Target,
      color: "blue",
    },
    {
      title: "Best Precision",
      value: bestPrecision ? `${bestPrecision.precision.toFixed(2)}%` : "-",
      description: bestPrecision?.model || "-",
      icon: Award,
      color: "green",
    },
    {
      title: "Best Recall",
      value: bestRecall ? `${bestRecall.recall.toFixed(2)}%` : "-",
      description: bestRecall?.model || "-",
      icon: TrendingUp,
      color: "purple",
    },
    {
      title: "Best F1-score",
      value: bestF1 ? `${bestF1.f1.toFixed(2)}%` : "-",
      description: bestF1?.model || "-",
      icon: Activity,
      color: "orange",
    },
  ];

  const evaluationMetrics = evaluation?.metrics;

  const evaluationCards = [
    {
      title: "Accuracy",
      value: evaluationMetrics?.accuracy,
      description: "Overall correct predictions",
      color: "blue",
    },
    {
      title: "Precision",
      value: evaluationMetrics?.precision,
      description: "Correct predicted churners",
      color: "green",
    },
    {
      title: "Recall",
      value: evaluationMetrics?.recall,
      description: "Actual churners identified",
      color: "purple",
    },
    {
      title: "F1 Score",
      value: evaluationMetrics?.f1,
      description: "Balance of precision and recall",
      color: "orange",
    },
    {
      title: "AUC",
      value: evaluationMetrics?.auc,
      description: "Ability to distinguish classes",
      color: "cyan",
    },
  ];

  const confusion = evaluation?.confusion_matrix;

  const confusionCells = [
    {
      label: "True Negative",
      value: confusion?.true_negative,
      description: "Correctly predicted retained",
      type: "correct",
    },
    {
      label: "False Positive",
      value: confusion?.false_positive,
      description: "Retained predicted as churn",
      type: "incorrect",
    },
    {
      label: "False Negative",
      value: confusion?.false_negative,
      description: "Churn predicted as retained",
      type: "incorrect",
    },
    {
      label: "True Positive",
      value: confusion?.true_positive,
      description: "Correctly predicted churn",
      type: "correct",
    },
  ];

  const rocData = (evaluation?.roc_curve || []).map((point) => ({
    fpr: point.fpr,
    tpr: point.tpr,
  }));

  const selectedModel =
    modelData.find((model) => model.model === "Logistic Regression") ||
    bestAccuracy;

  if (loading) {
    return (
      <div className="performance-page">
        <p>Loading model performance and evaluation results...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="performance-page">
        <div className="page-heading">
          <div>
            <h1>Model Performance</h1>
            <p>Evaluate and compare your trained machine learning models.</p>
          </div>

          <button
            className="performance-refresh-button"
            onClick={loadPerformance}
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>

        <div className="performance-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="performance-page">
      <div className="page-heading">
        <div>
          <h1>Model Performance</h1>
          <p>
            Evaluate and compare your trained machine learning models.
          </p>
        </div>

        <div className="performance-header-actions">
          <div className="performance-tag">
            <BrainCircuit size={17} />
            Model Evaluation
          </div>

          <button
            className="performance-refresh-button"
            onClick={loadPerformance}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {modelData.length === 0 ? (
        <div className="performance-error">
          No model comparison data available.
        </div>
      ) : (
        <>
          {/* MODEL COMPARISON SUMMARY */}
          <section className="performance-stats">
            {metricCards.map((item) => {
              const Icon = item.icon;

              return (
                <div className="performance-stat-card" key={item.title}>
                  <div className="performance-stat-top">
                    <span>{item.title}</span>

                    <div className={`performance-icon ${item.color}`}>
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2>{item.value}</h2>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </section>

          {/* MODEL COMPARISON CHART */}
          <section className="performance-chart-card">
            <div className="performance-card-heading">
              <div>
                <h3>Model Comparison</h3>
                <p>
                  Performance metrics across three ML algorithms
                </p>
              </div>

              <BarChart3 size={23} color="#3978e8" />
            </div>

            <div className="performance-chart">
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={modelData}
                  margin={{
                    top: 20,
                    right: 20,
                    left: 5,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e8edf5"
                  />

                  <XAxis
                    dataKey="model"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                  />

                  <YAxis
                    domain={[0, 100]}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#64748b", fontSize: 11 }}
                    unit="%"
                  />

                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />

                  <Bar
                    dataKey="accuracy"
                    name="Accuracy"
                    fill="#3978e8"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="precision"
                    name="Precision"
                    fill="#20a46b"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="recall"
                    name="Recall"
                    fill="#f2a541"
                    radius={[4, 4, 0, 0]}
                  />

                  <Bar
                    dataKey="f1"
                    name="F1-score"
                    fill="#9874dc"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* DETAILED MODEL COMPARISON TABLE */}
          <section className="performance-table-card">
            <div className="performance-card-heading">
              <div>
                <h3>Detailed Performance Metrics</h3>
                <p>Comparison of trained machine learning models</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="performance-table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>Accuracy</th>
                    <th>Precision</th>
                    <th>Recall</th>
                    <th>F1-score</th>
                  </tr>
                </thead>

                <tbody>
                  {modelData.map((model) => (
                    <tr key={model.model}>
                      <td>
                        <strong>{model.model}</strong>

                        {model.model === "Logistic Regression" && (
                          <span className="best-model-label">
                            Selected baseline
                          </span>
                        )}
                      </td>

                      <td>{model.accuracy.toFixed(2)}%</td>
                      <td>{model.precision.toFixed(2)}%</td>
                      <td>{model.recall.toFixed(2)}%</td>
                      <td>{model.f1.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* TEST DATASET EVALUATION */}
          <section className="evaluation-section">
            <div className="performance-card-heading">
              <div>
                <h3>Selected Model Evaluation</h3>
                <p>
                  {evaluation?.model || "Selected model"} evaluated on{" "}
                  {evaluation?.test_samples || 0} unseen test records
                </p>
              </div>

              <Gauge size={24} color="#3978e8" />
            </div>

            <div className="evaluation-metric-grid">
              {evaluationCards.map((item) => (
                <div
                  className="evaluation-metric-card"
                  key={item.title}
                >
                  <div className={`evaluation-metric-indicator ${item.color}`} />
                  <span>{item.title}</span>
                  <h2>
                    {typeof item.value === "number"
                      ? `${item.value.toFixed(2)}%`
                      : "-"}
                  </h2>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* CONFUSION MATRIX */}
          <section className="confusion-section">
            <div className="performance-card-heading">
              <div>
                <h3>Confusion Matrix</h3>
                <p>
                  How the model classified the {evaluation?.test_samples || 0} test records
                </p>
              </div>

              <Target size={23} color="#3978e8" />
            </div>

            <div className="confusion-matrix">
              <div className="confusion-axis-label">
                <span>Predicted: Retained</span>
                <span>Predicted: Churn</span>
              </div>

              <div className="confusion-grid">
                {confusionCells.map((cell) => (
                  <div
                    key={cell.label}
                    className={`confusion-cell ${cell.type}`}
                  >
                    <span>{cell.label}</span>
                    <h2>{cell.value ?? "-"}</h2>
                    <p>{cell.description}</p>

                    {cell.type === "correct" ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <XCircle size={18} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <p className="confusion-note">
              True Negative and True Positive are correct predictions.
              False Positive and False Negative are incorrect predictions.
            </p>
          </section>

          {/* ROC CURVE */}
          <section className="roc-section">
            <div className="performance-card-heading">
              <div>
                <h3>ROC Curve</h3>
                <p>
                  Receiver Operating Characteristic – model classification ability
                </p>
              </div>

              <Activity size={23} color="#3978e8" />
            </div>

            <div className="roc-chart">
              {rocData.length > 0 ? (
                <ResponsiveContainer width="100%" height={340}>
                  <LineChart
                    data={rocData}
                    margin={{
                      top: 15,
                      right: 25,
                      left: 10,
                      bottom: 20,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#e8edf5"
                    />

                    <XAxis
                      type="number"
                      dataKey="fpr"
                      domain={[0, 1]}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      label={{
                        value: "False Positive Rate",
                        position: "insideBottom",
                        offset: -10,
                      }}
                    />

                    <YAxis
                      type="number"
                      dataKey="tpr"
                      domain={[0, 1]}
                      tick={{ fill: "#64748b", fontSize: 12 }}
                      label={{
                        value: "True Positive Rate",
                        angle: -90,
                        position: "insideLeft",
                      }}
                    />

                    <Tooltip
                      formatter={(value) => Number(value).toFixed(3)}
                    />

                    <Line
                      type="monotone"
                      dataKey="tpr"
                      name="ROC Curve"
                      stroke="#3978e8"
                      strokeWidth={3}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p>No ROC curve data available.</p>
              )}
            </div>

            <div className="auc-summary">
              <strong>AUC Score: </strong>
              {evaluationMetrics?.auc?.toFixed(2) ?? "-"}%
              <p>
                A higher AUC generally indicates better ability to
                distinguish between churners and retained customers.
              </p>
            </div>
          </section>

          {/* MODEL INTERPRETATION */}
          <section className="model-explanation-grid">
            <div className="explanation-card">
              <div className="explanation-icon">
                <Award size={22} />
              </div>

              <h3>
                Selected Model: {selectedModel?.model || "Not available"}
              </h3>

              <p>
                {selectedModel?.model} achieved an accuracy of{" "}
                {selectedModel?.accuracy.toFixed(2)}%, precision of{" "}
                {selectedModel?.precision.toFixed(2)}%, recall of{" "}
                {selectedModel?.recall.toFixed(2)}%, and F1-score of{" "}
                {selectedModel?.f1.toFixed(2)}%. Logistic Regression is
                currently selected as the baseline model.
              </p>
            </div>

            <div className="explanation-card warning-card">
              <div className="explanation-icon warning-icon">
                <Activity size={22} />
              </div>

              <h3>Recall Improvement Opportunity</h3>

              <p>
                The selected model identifies{" "}
                {confusion?.true_positive ?? 0} out of{" "}
                {(confusion?.true_positive ?? 0) +
                  (confusion?.false_negative ?? 0)}{" "}
                actual churners. It misses{" "}
                {confusion?.false_negative ?? 0} churners, so improving
                churn recall is an important next step.
              </p>
            </div>
          </section>

          {/* METRIC EXPLANATIONS */}
          <section className="metric-explanation-section">
            <div className="performance-card-heading">
              <div>
                <h3>Understanding Evaluation Metrics</h3>
                <p>What each metric tells us about the model</p>
              </div>
            </div>

            <div className="metric-explanation-grid">
              {Object.entries(evaluation?.interpretation || {}).map(
                ([key, description]) => (
                  <div className="metric-explanation-card" key={key}>
                    <h4>{key.toUpperCase()}</h4>
                    <p>{description}</p>
                  </div>
                )
              )}
            </div>
          </section>

          <div className="evaluation-note">
            <strong>Evaluation note:</strong> These metrics are calculated
            using the held-out test dataset. Model comparison metrics are
            loaded separately from your model comparison CSV. Evaluation
            results describe performance on this test split and may differ
            from results on new customer data.
          </div>
        </>
      )}
    </div>
  );
}

export default ModelPerformance;
