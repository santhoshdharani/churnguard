
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  RefreshCw,
  History,
  AlertCircle,
  Search,
  Download,
  Users,
  UserRoundX,
  UserRoundCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { fetchPredictionHistory } from "../services/api";
import "./PredictionHistory.css";

function PredictionHistory() {
  const [history, setHistory] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 10;

  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchPredictionHistory({
        limit: 50,
        offset: 0,
      });

      setHistory(data.history || []);
      setTotal(data.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load prediction history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        String(item.id).includes(searchText) ||
        (item.gender || "").toLowerCase().includes(searchText) ||
        (item.contract || "").toLowerCase().includes(searchText);

      const matchesStatus =
        status === "All" || item.churn_status === status;

      return matchesSearch && matchesStatus;
    });
  }, [history, search, status]);

  const churnedCount = history.filter(
    (item) => item.churn_status === "Yes"
  ).length;

  const retainedCount = history.filter(
    (item) => item.churn_status === "No"
  ).length;

  const totalPages = Math.max(
    1,
    Math.ceil(filteredHistory.length / pageSize)
  );

  const paginatedHistory = filteredHistory.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, status]);

  const getRisk = (probability) => {
    const value = Number(probability);

    if (value < 30) {
      return { label: "Low Risk", className: "risk-low" };
    }

    if (value <= 60) {
      return { label: "Medium Risk", className: "risk-medium" };
    }

    return { label: "High Risk", className: "risk-high" };
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(
      date.includes("T") ? date : date.replace(" ", "T") + "Z"
    );

    return Number.isNaN(parsedDate.getTime())
      ? date
      : parsedDate.toLocaleString();
  };

  const exportCSV = () => {
    if (filteredHistory.length === 0) return;

    const headers = [
      "ID",
      "Gender",
      "Tenure",
      "Contract",
      "Monthly Charges",
      "Prediction",
      "Churn Probability",
      "Created At",
    ];

    const rows = filteredHistory.map((item) => [
      item.id,
      item.gender,
      item.tenure,
      item.contract,
      item.monthly_charges,
      item.churn_status,
      item.churn_probability,
      item.created_at,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "churnguard_prediction_history.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-container prediction-history-page">
      <div className="page-header history-page-header">
        <div>
          <div className="history-heading-tag">
            <History size={15} />
            Prediction Records
          </div>
          <h1>Prediction History</h1>
          <p>Track and review previously predicted customer churn records.</p>
        </div>

        <button
          className="history-refresh-button"
          onClick={loadHistory}
          disabled={loading}
        >
          <RefreshCw size={17} className={loading ? "refresh-spinning" : ""} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      <div className="history-stats-grid">
        <div className="history-stat-card">
          <div className="history-stat-icon total-icon">
            <Users size={22} />
          </div>
          <div>
            <p>Total Predictions</p>
            <h2>{total}</h2>
            <span>All saved prediction records</span>
          </div>
        </div>

        <div className="history-stat-card">
          <div className="history-stat-icon churn-icon">
            <UserRoundX size={22} />
          </div>
          <div>
            <p>Predicted Churn</p>
            <h2>{churnedCount}</h2>
            <span>Among the latest loaded records</span>
          </div>
        </div>

        <div className="history-stat-card">
          <div className="history-stat-icon retained-icon">
            <UserRoundCheck size={22} />
          </div>
          <div>
            <p>Predicted Retained</p>
            <h2>{retainedCount}</h2>
            <span>Among the latest loaded records</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="history-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="history-table-container">
        <div className="history-table-heading">
          <div>
            <h2>Recent Predictions</h2>
            <p>Review individual customer prediction results.</p>
          </div>

          <button
            className="history-export-button"
            onClick={exportCSV}
            disabled={filteredHistory.length === 0 || loading}
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>

        <div className="history-filters">
          <div className="history-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search ID, gender, or contract..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="history-status-filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All Predictions</option>
            <option value="Yes">Churned</option>
            <option value="No">Retained</option>
          </select>
        </div>

        {loading ? (
          <p className="history-message">Loading prediction history...</p>
        ) : filteredHistory.length === 0 ? (
          <div className="history-empty">
            <History size={32} />
            <h3>No prediction records found</h3>
            <p>
              {history.length === 0
                ? "Make your first prediction to see it here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (
          <>
            <div className="table-scroll">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Gender</th>
                    <th>Tenure</th>
                    <th>Contract</th>
                    <th>Monthly Charges</th>
                    <th>Prediction</th>
                    <th>Churn Probability</th>
                    <th>Risk Level</th>
                    <th>Created At</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedHistory.map((item) => {
                    const probability = Number(item.churn_probability) || 0;
                    const risk = getRisk(probability);

                    return (
                      <tr key={item.id}>
                        <td className="history-id">#{item.id}</td>
                        <td>{item.gender || "-"}</td>
                        <td>{item.tenure} months</td>
                        <td>{item.contract || "-"}</td>
                        <td>
                          ₹{Number(item.monthly_charges || 0).toFixed(2)}
                        </td>
                        <td>
                          <span
                            className={`prediction-badge ${
                              item.churn_status === "Yes"
                                ? "churn-yes"
                                : "churn-no"
                            }`}
                          >
                            {item.churn_status === "Yes"
                              ? "Churn"
                              : "Retained"}
                          </span>
                        </td>
                        <td>
                          <div className="history-probability">
                            <span>{probability.toFixed(2)}%</span>
                            <div className="history-progress-track">
                              <div
                                className={`history-progress-fill ${risk.className}`}
                                style={{
                                  width: `${Math.min(100, Math.max(0, probability))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`history-risk-badge ${risk.className}`}>
                            {risk.label}
                          </span>
                        </td>
                        <td className="history-date">
                          {formatDate(item.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="history-pagination">
              <p>
                Showing{" "}
                {filteredHistory.length === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}
                {" "}to{" "}
                {Math.min(currentPage * pageSize, filteredHistory.length)}
                {" "}of {filteredHistory.length} loaded records
              </p>

              <div className="history-pagination-controls">
                <button
                  onClick={() => setCurrentPage((page) => page - 1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() => setCurrentPage((page) => page + 1)}
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PredictionHistory;