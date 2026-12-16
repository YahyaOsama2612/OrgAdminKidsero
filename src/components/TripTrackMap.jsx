import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [30.0444, 31.2357];

const validPoint = (point) =>
  point &&
  Number.isFinite(Number(point.lat)) &&
  Number.isFinite(Number(point.lng))
    ? [Number(point.lat), Number(point.lng)]
    : null;

const busIcon = L.divIcon({
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  html: '<div style="width:36px;height:36px;border-radius:50%;background:#1D4E89;color:#fff;border:3px solid #fff;box-shadow:0 2px 8px rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;font-size:18px">🚌</div>',
});

export default function TripTrackMap({ location, pickupPoints }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 13,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    layerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const stops = (pickupPoints || [])
      .map((point) => ({ ...point, pair: validPoint(point) }))
      .filter((point) => point.pair);

    stops.forEach((point) => {
      const icon = L.divIcon({
        className: "",
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        html: `<div style="width:28px;height:28px;border-radius:50%;background:#fff;color:#1D4E89;border:2px solid #1D4E89;box-shadow:0 2px 6px rgba(15,23,42,.25);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${point.order}</div>`,
      });
      L.marker(point.pair, { icon })
        .bindTooltip(point.pickupPointName || point.pickupPointNameAr || `Stop ${point.order}`)
        .addTo(layer);
    });

    if (stops.length > 1) {
      L.polyline(
        stops.map((point) => point.pair),
        { color: "#29A8E0", weight: 4, opacity: 0.8 },
      ).addTo(layer);
    }

    const busPoint = validPoint(location);
    if (busPoint) {
      L.marker(busPoint, { icon: busIcon, zIndexOffset: 1000 })
        .bindTooltip("Live bus location", { permanent: false })
        .addTo(layer);
    }

    const bounds = L.latLngBounds([
      ...stops.map((point) => point.pair),
      ...(busPoint ? [busPoint] : []),
    ]);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [35, 35], maxZoom: 16 });
    } else if (busPoint) {
      map.setView(busPoint, 15);
    }
  }, [location, pickupPoints]);

  return (
    <div
      ref={containerRef}
      className="h-80 w-full overflow-hidden rounded-xl border border-slate-200"
      aria-label="Live trip map"
    />
  );
}
