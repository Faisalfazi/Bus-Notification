import React, { useState } from "react";
import ParentDashboard from "./pages/ParentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import { ToastContainer } from "react-toastify";

export default function App() {
  const [view, setView] = useState("parent"); // "parent" or "admin"

  return (
    <div className="app-root">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <a className="navbar-brand fw-bold" href="#">
            Bus Arrival Notification
          </a>
          <div className="d-flex">
            <button
              className={`btn btn-sm me-2 ${view === "parent" ? "btn-light" : "btn-outline-light"}`}
              onClick={() => setView("parent")}
            >
              Parent View
            </button>
            <button
              className={`${view === "admin" ? "btn-light" : "btn-outline-light"} btn btn-sm`}
              onClick={() => setView("admin")}
            >
              Admin View
            </button>
          </div>
        </div>
      </nav>

      <main className="container my-4">
        {view === "parent" ? <ParentDashboard /> : <AdminDashboard />}
      </main>

      <ToastContainer position="top-right" newestOnTop />
    </div>
  );
}
