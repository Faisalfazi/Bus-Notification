import React, { useEffect, useMemo, useState, useRef } from "react";
import { GoogleMap, Marker, Polyline, useLoadScript } from "@react-google-maps/api";
import { calculateDistanceKm } from "../utils/geoutils";

const containerStyle = {
  width: "100%",
  height: "520px",
};

const mapOptions = {
  mapTypeControl: false,
  streetViewControl: false,
  fullscreenControl: false,
  zoomControl: true,
};

export default function Map({
  routeCoords,
  studentStops,
  onPositionUpdate,
  isRunning,
  speedKmph = 25,
}) {
  // routeCoords: [{lat,lng}, ...] path the bus will follow
  // studentStops: [{id, name, lat, lng}]
  // onPositionUpdate: callback with current pos and ETA data

  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  const [busPos, setBusPos] = useState(routeCoords[0]);
  const idxRef = useRef(0);
  const fractionRef = useRef(0); // how far between idx and idx+1 (0..1)
  const lastTimestampRef = useRef(null);

  // Precompute segment distances (km)
  const segments = useMemo(() => {
    const s = [];
    for (let i = 0; i < routeCoords.length - 1; i++) {
      s.push(calculateDistanceKm(routeCoords[i], routeCoords[i + 1]));
    }
    return s;
  }, [routeCoords]);

  // Simulation loop
  useEffect(() => {
    lastTimestampRef.current = performance.now();
    let rafId = null;

    function step(now) {
      if (!isRunning) {
        lastTimestampRef.current = now;
        rafId = requestAnimationFrame(step);
        return;
      }
      const dtSec = (now - lastTimestampRef.current) / 1000; // seconds
      lastTimestampRef.current = now;

      // speedKmph -> km/sec
      const kmPerSec = speedKmph / 3600;
      let distanceToMove = kmPerSec * dtSec; // km

      // Walk along segments
      while (distanceToMove > 0) {
        const i = idxRef.current;
        if (i >= routeCoords.length - 1) {
          // reached end
          idxRef.current = routeCoords.length - 1;
          fractionRef.current = 0;
          distanceToMove = 0;
          break;
        }
        const segLen = segments[i];
        const remainingSegKm = segLen * (1 - fractionRef.current);
        if (distanceToMove >= remainingSegKm) {
          // jump to next node
          distanceToMove -= remainingSegKm;
          idxRef.current += 1;
          fractionRef.current = 0;
        } else {
          // move along segment proportionally
          fractionRef.current += distanceToMove / segLen;
          distanceToMove = 0;
        }
      }

      // compute new position
      const i = Math.min(idxRef.current, routeCoords.length - 1);
      const j = Math.min(i + 1, routeCoords.length - 1);
      const a = routeCoords[i];
      const b = routeCoords[j];

      const f = fractionRef.current;
      const lat = a.lat + (b.lat - a.lat) * f;
      const lng = a.lng + (b.lng - a.lng) * f;

      const pos = { lat, lng };
      setBusPos(pos);

      // calculate ETA to next student stop(s)
      if (onPositionUpdate) {
        // find nearest student stop ahead (Euclidean/distance)
        let nearest = null;
        let minDist = Infinity;
        for (const sstop of studentStops) {
          const d = calculateDistanceKm(pos, { lat: sstop.lat, lng: sstop.lng });
          if (d < minDist) {
            minDist = d;
            nearest = sstop;
          }
        }
        // ETA in minutes = (distance km / speed km/h) * 60
        const etaMin = minDist / (speedKmph || 1) * 60;
        onPositionUpdate({ pos, nearestStop: nearest, distanceKm: minDist, etaMin });
      }

      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isRunning, routeCoords, segments, speedKmph, studentStops, onPositionUpdate]);

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading map...</div>;

  const center = busPos || routeCoords[0];

  return (
    <div className="map-card shadow-sm rounded">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={14}
        options={mapOptions}
      >
        {/* route polyline */}
        <Polyline
          path={routeCoords}
          options={{ strokeColor: "#1976d2", strokeWeight: 5, clickable: false }}
        />

        {/* bus marker */}
        <Marker
          position={busPos}
          icon={{
            path:
              "M12 2C8.13 2 5 5.13 5 9v7c0 1.1.9 2 2 2h1v2h8v-2h1c1.1 0 2-.9 2-2V9c0-3.87-3.13-7-7-7z",
            fillColor: "#ff6b6b",
            fillOpacity: 1,
            strokeWeight: 0,
            scale: 1.6,
            anchor: { x: 12, y: 24 },
          }}
        />

        {/* student stops */}
        {studentStops.map((s) => (
          <Marker key={s.id} position={{ lat: s.lat, lng: s.lng }} label={s.name} />
        ))}
      </GoogleMap>
    </div>
  );
}
