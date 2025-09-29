import React from "react";
import Map from "./Map";

export default function Dashboard({
  routeCoords,
  studentStops,
  isRunning,
  setIsRunning,
  onPositionUpdate,
  speed,
}) {
  return (
    <div className="row gx-4">
      <div className="col-lg-8 mb-4">
        <div className="card h-100 shadow-sm">
          <div className="card-body p-3">
            <Map
              routeCoords={routeCoords}
              studentStops={studentStops}
              isRunning={isRunning}
              onPositionUpdate={onPositionUpdate}
              speedKmph={speed}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-4 mb-4">
        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <h5 className="card-title">Controls</h5>
            <p className="card-text">Simulate the bus movement and monitor ETA/notifications.</p>
            <div className="d-grid gap-2">
              <button
                className={`btn ${isRunning ? "btn-danger" : "btn-success"}`}
                onClick={() => setIsRunning((s) => !s)}
              >
                {isRunning ? "Stop Simulation" : "Start Simulation"}
              </button>
            </div>
          </div>
        </div>

        <div className="card shadow-sm mb-3">
          <div className="card-body">
            <h6>Legend</h6>
            <ul className="list-unstyled small">
              <li>
                <span className="badge bg-danger me-2">&nbsp;</span> Bus
              </li>
              <li>
                <span className="badge bg-primary me-2">&nbsp;</span> Route
              </li>
              <li>
                <span className="badge bg-secondary me-2">&nbsp;</span> Student stop
              </li>
            </ul>
          </div>
        </div>

        <div className="card shadow-sm">
          <div className="card-body">
            <h6>Info</h6>
            <p className="mb-1">This demo simulates GPS updates in the browser — no physical GPS device required.</p>
            <p className="text-muted small mb-0">Use the controls to start/stop. Notifications appear when the bus is near a stop.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
