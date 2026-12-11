import { useEffect, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  LoaderCircle,
  UserRound,
  Filter,
} from "lucide-react";

import { fetchCustomers } from "../services/api";
import "./Customers.css";

const PAGE_SIZE = 10;

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    const loadCustomers = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await fetchCustomers({
          search,
          status,
          limit: PAGE_SIZE,
          offset: page * PAGE_SIZE,
        });

        if (isActive) {
          setCustomers(data.customers);
          setTotal(data.total);
        }
      } catch (err) {
        if (isActive) {
          setError(err.message);
          setCustomers([]);
          setTotal(0);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    const timer = setTimeout(loadCustomers, 300);

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [search, status, page, refreshKey]);

  const handleSearch = (event) => {
    setSearch(event.target.value);
    setPage(0);
  };

  const handleStatus = (event) => {
    setStatus(event.target.value);
    setPage(0);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);
  const firstRecord = total === 0 ? 0 : page * PAGE_SIZE + 1;
  const lastRecord = Math.min((page + 1) * PAGE_SIZE, total);

  const formatCurrency = (amount) => {
    return `₹${Number(amount).toFixed(2)}`;
  };

  return (
    <div className="customers-page">
      <div className="page-heading">
        <div>
          <h1>Customer Management</h1>
          <p>
            Explore customer records and monitor churn status
            from your telecom dataset.
          </p>
        </div>

        <div className="customers-heading-tag">
          <Users size={17} />
          Customer Database
        </div>
      </div>

      <section className="customer-summary">
        <div className="customer-summary-icon">
          <UserRound size={23} />
        </div>

        <div>
          <span>Total matching customers</span>
          <h2>{total.toLocaleString()}</h2>
        </div>
      </section>

      <section className="customer-table-card">
        <div className="customer-toolbar">
          <div>
            <h3>Customer Records</h3>
            <p>Search and filter your customer dataset</p>
          </div>

          <button
            className="customer-refresh"
            onClick={() => setRefreshKey((current) => current + 1)}
            disabled={loading}
            type="button"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="customer-filters">
          <div className="customer-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by customer ID..."
              value={search}
              onChange={handleSearch}
            />
          </div>

          <div className="customer-status-filter">
            <Filter size={17} />
            <select value={status} onChange={handleStatus}>
              <option value="All">All Customers</option>
              <option value="Yes">Churned Customers</option>
              <option value="No">Retained Customers</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="customers-error">
            <AlertCircle size={19} />
            <span>{error}</span>
          </div>
        )}

        <div className="customer-table-wrapper">
          <table className="customer-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Gender</th>
                <th>Tenure</th>
                <th>Contract</th>
                <th>Internet Service</th>
                <th>Monthly Charges</th>
                <th>Churn Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="customer-message">
                    <LoaderCircle className="customer-spinner" size={25} />
                    <span>Loading customer records...</span>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="7" className="customer-message">
                    Unable to load customer records.
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="customer-message">
                    No matching customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.customerID}>
                    <td>
                      <strong className="customer-id">
                        {customer.customerID}
                      </strong>
                    </td>

                    <td>{customer.gender}</td>

                    <td>{customer.tenure} months</td>

                    <td>{customer.Contract}</td>

                    <td>{customer.InternetService}</td>

                    <td>{formatCurrency(customer.MonthlyCharges)}</td>

                    <td>
                      <span
                        className={`churn-badge ${
                          customer.Churn === "Yes"
                            ? "churned"
                            : "retained"
                        }`}
                      >
                        <span className="status-dot" />
                        {customer.Churn === "Yes"
                          ? "Churned"
                          : "Retained"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="customer-pagination">
          <span>
            Showing {firstRecord}–{lastRecord} of {total} customers
          </span>

          <div className="pagination-controls">
            <button
              type="button"
              disabled={page === 0 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span className="page-number">
              {totalPages === 0 ? 0 : page + 1} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page + 1 >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Customers;
