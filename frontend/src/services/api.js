
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Customer churn prediction
export const predictChurn = async (customerData) => {
  try {
    const response = await API.post("/api/predict", customerData);
    return response.data;
  } catch (error) {
    console.error("Prediction API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to connect to the prediction server.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

// Fetch customer records
export const fetchCustomers = async ({
  search = "",
  status = "All",
  limit = 10,
  offset = 0,
} = {}) => {
  try {
    const response = await API.get("/api/customers", {
      params: { search, status, limit, offset },
    });
    return response.data;
  } catch (error) {
    console.error("Customer API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to fetch customer records.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

// Fetch dashboard statistics
export const fetchDashboardStats = async () => {
  try {
    const response = await API.get("/api/dashboard/stats");
    return response.data;
  } catch (error) {
    console.error("Dashboard API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to fetch dashboard statistics.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

// Fetch prediction history
export const fetchPredictionHistory = async ({
  limit = 50,
  offset = 0,
} = {}) => {
  try {
    const response = await API.get("/api/predictions/history", {
      params: { limit, offset },
    });
    return response.data;
  } catch (error) {
    console.error("Prediction history API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to fetch prediction history.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

// Fetch model explainability
export const fetchModelExplainability = async (limit = 15) => {
  try {
    const response = await API.get("/api/model/explainability", {
      params: { limit },
    });
    return response.data;
  } catch (error) {
    console.error("Model explainability API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to fetch model explainability.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

// Fetch model evaluation metrics
export const fetchModelEvaluation = async () => {
  try {
    const response = await API.get("/api/model/evaluation");
    return response.data;
  } catch (error) {
    console.error("Model evaluation API error:", error);
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Unable to fetch model evaluation metrics.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }
};

export default API;
