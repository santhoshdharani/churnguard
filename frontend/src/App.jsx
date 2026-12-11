
import { useState } from "react";

import {
  LayoutDashboard,
  Users,
  BrainCircuit,
  ChartNoAxesCombined,
  Settings,
  Bell,
  Search,
  Menu,
  ChevronRight,
  History,
  Lightbulb,
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Prediction from "./pages/Prediction";
import PredictionHistory from "./pages/PredictionHistory";
import ModelPerformance from "./pages/ModelPerformance";
import Explainability from "./pages/Explainability";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customers", icon: Users },
    { name: "Churn Prediction", icon: BrainCircuit },
    { name: "Model Performance", icon: ChartNoAxesCombined },
    { name: "Model Explainability", icon: Lightbulb },
    { name: "Prediction History", icon: History },
  ];

  function renderPage() {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Customers":
        return <Customers />;

      case "Churn Prediction":
        return <Prediction />;

      case "Model Performance":
        return <ModelPerformance />;

      case "Model Explainability":
        return <Explainability />;

      case "Prediction History":
        return <PredictionHistory />;

      default:
        return <Dashboard />;
    }
  }

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>

          <div>
            <h2>ChurnGuard</h2>
            <span>AI Analytics Platform</span>
          </div>
        </div>

        <div className="nav-section">
          <span className="nav-label">MAIN MENU</span>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
                type="button"
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>

        <div className="sidebar-bottom">
          <button className="nav-item" type="button">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile-card">
            <div className="profile-avatar">CG</div>

            <div>
              <strong>ChurnGuard Admin</strong>
              <span>Administrator</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
              type="button"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>ChurnGuard</span>
              <ChevronRight size={15} />
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={17} />
              <input placeholder="Search..." />
            </div>

            <button
              className="notification-button"
              type="button"
              aria-label="Notifications"
            >
              <Bell size={20} />
              <span />
            </button>

            <div className="top-avatar">CG</div>
          </div>
        </header>

        <div className="content-area">
          {renderPage()}
        </div>

        <footer className="footer">
          ChurnGuard © 2026 · AI-Powered Customer Churn Prediction
        </footer>
      </main>
    </div>
  );
}

export default App;