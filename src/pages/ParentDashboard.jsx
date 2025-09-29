import React, { useCallback, useState } from "react";
import Dashboard from "../components/Dashboard";
import { showArrivalToast, showInfoToast } from "../components/Notification";
import { calculateDistanceKm } from "../utils/geoutils";

export default function ParentDashboard() {
  // Example demo route & stops (change to your local area coordinates if you like)
  const route = [
    { lat: 12.9718, lng: 77.5946 }, // A
    { lat: 12.9727, lng: 77.5895 },
    { lat: 12.9745, lng: 77.5840 },
    { lat: 12.9763, lng: 77.5790 },
    { lat: 12.9781, lng: 77.5750 }, // near stop
    { lat: 12.9800, lng: 77.5700 },
  ];

  const studentStops = [
    { id: 1, name: "Home - Ram", lat: 12.9757, lng: 77.5835 },
    { id: 2, name: "Home - Priya", lat: 12.9780, lng: 77.5748 },
  ];

  const [isRunning, setIsRunning] = useState(false);
  const [speed] = useState(25); // km/h average

  // Keep track to avoid sending repeated toasts for same arrival event
  const lastNotifiedRef = React.useRef({});

  const handlePositionUpdate = useCallback(({ pos, nearestStop, distanceKm, etaMin }) => {
    // show on-screen notifications for parents when bus < threshold (0.6 km ~ ~1-3 min)
    const thresholdKm = 0.6; // ~600 meters
    if (nearestStop && distanceKm <= thresholdKm) {
      const key = `${nearestStop.id}`;
      const now = Date.now();
      if (!lastNotifiedRef.current[key] || now - lastNotifiedRef.current[key] > 1000 * 60 * 3) {
        showArrivalToast(nearestStop.name, etaMin);
        lastNotifiedRef.current[key] = now;
      }
    }

    // Optionally show a small banner for current nearest stop
    if (nearestStop) {
      // show an info toast every ~2 mins to demonstrate
      const key2 = `info-${nearestStop.id}`;
      const now = Date.now();
      if (!lastNotifiedRef.current[key2] || now - lastNotifiedRef.current[key2] > 1000 * 60 * 2) {
        showInfoToast(`Nearest stop: ${nearestStop.name} • ${Math.round(distanceKm*1000)} m away`);
        lastNotifiedRef.current[key2] = now;
      }
    }
  }, []);

  return (
    <div>
      <div className="mb-3">
        <h3 className="mb-0">Parent Dashboard</h3>
        <small className="text-muted">Track the bus in real-time. Notifications will arrive when it’s close.</small>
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
