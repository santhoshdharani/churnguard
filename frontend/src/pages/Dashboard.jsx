
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserMinus,
  UserCheck,
  TrendingUp,
  RefreshCw,
  AlertCircle,
  LoaderCircle,
  Clock,
  IndianRupee,
  Lightbulb,
  FileBarChart,
  CreditCard,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { fetchDashboardStats } from "../services/api";
import "./Dashboard.css";

const COLORS = ["#e87575", "#20a46b"];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message || "Unable to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const cards = stats
    ? [
        {
          title: "Total Customers",
          value: formatNumber(stats.total_customers),
          description: "Customers in dataset",
          icon: Users,
          color: "blue",
        },
        {
          title: "Churned Customers",
          value: formatNumber(stats.churned_customers),
          description: "Customers who left",
          icon: UserMinus,
          color: "red",
        },
        {
          title: "Retained Customers",
          value: formatNumber(stats.retained_customers),
          description: "Customers retained",
          icon: UserCheck,
          color: "green",
        },
        {
          title: "Churn Rate",
          value: `${stats.churn_rate}%`,
          description: "Overall customer churn",
          icon: TrendingUp,
          color: "orange",
        },
        {
          title: "Average Tenure",
          value: `${stats.average_tenure} months`,
          description: "Average customer duration",
          icon: Clock,
          color: "purple",
        },
        {
          title: "Average Monthly Charges",
          value: `₹${stats.average_monthly_charges}`,
          description: "Average monthly billing",
          icon: IndianRupee,
          color: "teal",
        },
      ]
    : [];

  const contractData = stats?.contract_churn || [];
  const paymentData = stats?.payment_method_churn || [];

  const highestChurnContract = [...contractData].sort(
    (a, b) => b.churn_rate - a.churn_rate
  )[0];

  const lowestChurnContract = [...contractData].sort(
    (a, b) => a.churn_rate - b.churn_rate
  )[0];

  const highestChurnPayment = [...paymentData].sort(
    (a, b) => b.churn_rate - a.churn_rate
  )[0];

  if (loading && !stats) {
    return (
      <div className="dashboard-state">
        <LoaderCircle className="dashboard-spinner" size={34} />
        <p>Loading dashboard statistics...</p>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="dashboard-state dashboard-error">
        <AlertCircle size={30} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
        <button onClick={loadStats} type="button">
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor customer activity and discover churn patterns
            using your telecom dataset.
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={loadStats}
          disabled={loading}
          type="button"
        >
          <RefreshCw
            size={16}
            className={loading ? "dashboard-spinner" : ""}
          />
          {loading ? "Refreshing..." : "Refresh Data"}
        </button>
      </div>

      {error && (
        <div className="dashboard-warning">
          <AlertCircle size={17} />
          {error} Showing the last successfully loaded data.
        </div>
      )}

      {/* Customer metrics */}
      <section className="dashboard-metric-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="dashboard-metric-card" key={card.title}>
              <div className="dashboard-metric-top">
                <span>{card.title}</span>
                <div className={`dashboard-metric-icon ${card.color}`}>
                  <Icon size={20} />
                </div>
              </div>

              <h2>{card.value}</h2>
              <p>{card.description}</p>
            </div>
          );
        })}
      </section>

      {/* Main charts */}
      <section className="dashboard-chart-grid">
        <div className="dashboard-chart-card">
          <div className="dashboard-chart-heading">
            <div>
              <h3>Customer Churn Distribution</h3>
              <p>Churned versus retained customers</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={290}>
            <PieChart>
              <Pie
                data={stats.churn_distribution || []}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={95}
                innerRadius={55}
                paddingAngle={3}
                label={({ percent }) =>
                  `${(percent * 100).toFixed(1)}%`
                }
              >
                {(stats.churn_distribution || []).map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>

              <Tooltip
                formatter={(value) => [
                  formatNumber(value),
                  "Customers",
                ]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-chart-card">
          <div className="dashboard-chart-heading">
            <div>
              <h3>Churn Rate by Contract</h3>
              <p>Percentage of churned customers in each contract group</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={290}>
            <BarChart
              data={contractData}
              margin={{ top: 15, right: 10, left: 0, bottom: 5 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e8edf5"
              />

              <XAxis
                dataKey="contract"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [`${value}%`, "Churn rate"]}
              />

              <Bar
                dataKey="churn_rate"
                name="Churn rate"
                fill="#3978e8"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Contract performance */}
      <section className="dashboard-contract-section">
        <div className="dashboard-section-heading">
          <div className="dashboard-section-icon">
            <FileBarChart size={19} />
          </div>

          <div>
            <h3>Contract Performance</h3>
            <p>Customer distribution and churn across contract types</p>
          </div>
        </div>

        <div className="dashboard-contract-table-wrapper">
          <table className="dashboard-contract-table">
            <thead>
              <tr>
                <th>Contract Type</th>
                <th>Total Customers</th>
                <th>Churned</th>
                <th>Churn Rate</th>
                <th>Churn Level</th>
              </tr>
            </thead>

            <tbody>
              {contractData.map((item) => {
                const risk =
                  item.churn_rate >= 30
                    ? "High"
                    : item.churn_rate >= 10
                      ? "Medium"
                      : "Low";

                return (
                  <tr key={item.contract}>
                    <td className="contract-name">{item.contract}</td>
                    <td>{formatNumber(item.total)}</td>
                    <td>{formatNumber(item.churned)}</td>
                    <td className="contract-rate">
                      {item.churn_rate}%
                    </td>
                    <td>
                      <span
                        className={`contract-risk ${risk.toLowerCase()}`}
                      >
                        {risk}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* NEW: Payment method analysis */}
      <section className="dashboard-payment-section">
        <div className="dashboard-section-heading">
          <div className="dashboard-payment-icon">
            <CreditCard size={19} />
          </div>

          <div>
            <h3>Payment Method Analysis</h3>
            <p>
              Compare customer churn percentages across payment methods
            </p>
          </div>
        </div>

        <div className="dashboard-payment-chart">
          <ResponsiveContainer width="100%" height={330}>
            <BarChart
              data={paymentData}
              layout="vertical"
              margin={{ top: 10, right: 35, left: 15, bottom: 10 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e8edf5"
              />

              <XAxis
                type="number"
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 10, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                type="category"
                dataKey="payment_method"
                width={175}
                tick={{ fontSize: 10, fill: "#536176" }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [`${value}%`, "Churn rate"]}
              />

              <Bar
                dataKey="churn_rate"
                name="Churn rate"
                fill="#3978e8"
                radius={[0, 5, 5, 0]}
                barSize={27}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="dashboard-contract-table-wrapper">
          <table className="dashboard-contract-table">
            <thead>
              <tr>
                <th>Payment Method</th>
                <th>Total Customers</th>
                <th>Churned Customers</th>
                <th>Churn Rate</th>
              </tr>
            </thead>

            <tbody>
              {paymentData.map((item) => (
                <tr key={item.payment_method}>
                  <td className="contract-name">
                    {item.payment_method}
                  </td>
                  <td>{formatNumber(item.total)}</td>
                  <td>{formatNumber(item.churned)}</td>
                  <td className="contract-rate">
                    {item.churn_rate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dynamic insights */}
      <section className="dashboard-insights-grid">
        {highestChurnContract && (
          <div className="dashboard-insight">
            <div className="dashboard-insight-icon">
              <Lightbulb size={21} />
            </div>

            <div>
              <strong>Highest Churn Contract</strong>
              <h3>{highestChurnContract.contract}</h3>
              <p>
                This contract has a churn rate of{" "}
                <b>{highestChurnContract.churn_rate}%</b>, the highest
                among the contract groups.
              </p>
            </div>
          </div>
        )}

        {lowestChurnContract && (
          <div className="dashboard-insight success-insight">
            <div className="dashboard-insight-icon">
              <UserCheck size={21} />
            </div>

            <div>
              <strong>Lowest Churn Contract</strong>
              <h3>{lowestChurnContract.contract}</h3>
              <p>
                This contract has a churn rate of{" "}
                <b>{lowestChurnContract.churn_rate}%</b>, the lowest
                among the contract groups.
              </p>
            </div>
          </div>
        )}

        {highestChurnPayment && (
          <div className="dashboard-insight payment-insight">
            <div className="dashboard-insight-icon">
              <CreditCard size={21} />
            </div>

            <div>
              <strong>Highest Churn Payment Method</strong>
              <h3>{highestChurnPayment.payment_method}</h3>
              <p>
                {formatNumber(highestChurnPayment.churned)} out of{" "}
                {formatNumber(highestChurnPayment.total)} customers
                churned. Churn rate:{" "}
                <b>{highestChurnPayment.churn_rate}%</b>.
              </p>
            </div>
          </div>
        )}
      </section>

      <div className="dashboard-data-note">
        <AlertCircle size={16} />
        <p>
          Insights describe patterns observed in the dataset.
          They do not establish that contract type or payment method
          causes customer churn.
        </p>
      </div>
    </div>
  );
}

export default Dashboard;
