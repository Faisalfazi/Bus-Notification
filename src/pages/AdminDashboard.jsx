import React, { useCallback, useState } from "react";
import Dashboard from "../components/Dashboard";
import { showInfoToast } from "../components/Notification";

export default function AdminDashboard() {
  const route = [
    { lat: 12.9718, lng: 77.5946 },
    { lat: 12.9727, lng: 77.5895 },
    { lat: 12.9745, lng: 77.5840 },
    { lat: 12.9763, lng: 77.5790 },
    { lat: 12.9781, lng: 77.5750 },
    { lat: 12.9800, lng: 77.5700 },
  ];

  const studentStops = [
    { id: 1, name: "Stop A", lat: 12.9757, lng: 77.5835 },
    { id: 2, name: "Stop B", lat: 12.9780, lng: 77.5748 },
  ];

  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(30);

  const handlePositionUpdate = useCallback(({ pos, nearestStop, distanceKm, etaMin }) => {
    // Admin gets periodic info to monitor buses
    if (nearestStop && distanceKm < 1.2) {
      showInfoToast(`Bus near ${nearestStop.name} — ETA ${Math.round(etaMin)} min`);
    }
  }, []);

  return (
    <div>
      <div className="mb-3">
        <h3 className="mb-0">Admin Dashboard</h3>
        <small className="text-muted">Overview of bus routes, current location and ETA.</small>
      </div>

      <div className="mb-3">
        <label className="form-label">Simulation speed (km/h)</label>
        <input
          type="range"
          min="10"
          max="60"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="form-range"
        />
        <div>Current speed: {speed} km/h</div>
      </div>

      <Dashboard
        routeCoords={route}
        studentStops={studentStops}
        isRunning={isRunning}
        setIsRunning={setIsRunning}
        onPositionUpdate={handlePositionUpdate}
        speed={speed}
      />
    </div>
  );
}
