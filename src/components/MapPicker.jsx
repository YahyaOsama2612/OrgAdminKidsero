import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useT } from "@/store/useLangStore";

const DEFAULT_CENTER = [30.0444, 31.2357]; // Cairo fallback

const isValidCoord = (v) =>
  v !== "" && v != null && Number.isFinite(Number(v));

const toPair = (p) =>
  p && isValidCoord(p.lat) && isValidCoord(p.lng)
    ? [Number(p.lat), Number(p.lng)]
    : null;

const roundCoord = (n) => Number(Number(n).toFixed(6));

function makePinIcon(label) {
  return L.divIcon({
    className: "",
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:#1D4E89;color:#fff;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;font-family:sans-serif;">${label ?? ""}</div>`,
  });
}

function drawZoneOverlay(layerGroup, zone) {
  if (!zone) return null;
  if (zone.zoneType === "circle") {
    const c = toPair(zone.centerOfCoverageArea);
    const r = Number(zone.coverageAreaRadius);
    if (c && Number.isFinite(r) && r > 0) {
      return L.circle(c, {
        radius: r,
        color: "#29A8E0",
        fillColor: "#29A8E0",
        fillOpacity: 0.12,
        weight: 2,
      }).addTo(layerGroup);
    }
  } else if (zone.zoneType === "polygon" && Array.isArray(zone.points)) {
    const pts = zone.points.map(toPair).filter(Boolean);
    if (pts.length >= 3) {
      return L.polygon(pts, {
        color: "#29A8E0",
        fillColor: "#29A8E0",
        fillOpacity: 0.12,
        weight: 2,
      }).addTo(layerGroup);
    }
  }
  return null;
}

/**
 * Interactive single-point map picker (for Pickup Points).
 * Clicking the map or dragging the marker calls `onChange({ lat, lng })`.
 */
export function PointMapPicker({
  lat,
  lng,
  onChange,
  zone,
  height = "320px",
  readOnly = false,
}) {
  const t = useT();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initial =
      isValidCoord(lat) && isValidCoord(lng)
        ? [Number(lat), Number(lng)]
        : DEFAULT_CENTER;

    const map = L.map(containerRef.current, {
      center: initial,
      zoom: 13,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layerGroup;

    if (!readOnly) {
      map.on("click", (e) => {
        onChangeRef.current?.({
          lat: roundCoord(e.latlng.lat),
          lng: roundCoord(e.latlng.lng),
        });
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync marker & zone overlay
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const zoneShape = drawZoneOverlay(layer, zone);

    if (isValidCoord(lat) && isValidCoord(lng)) {
      const pos = [Number(lat), Number(lng)];
      const marker = L.marker(pos, {
        draggable: !readOnly,
        icon: makePinIcon("P"),
      }).addTo(layer);

      if (!readOnly) {
        marker.on("dragend", () => {
          const p = marker.getLatLng();
          onChangeRef.current?.({
            lat: roundCoord(p.lat),
            lng: roundCoord(p.lng),
          });
        });
      }
      map.panTo(pos, { animate: true });
    } else if (zoneShape) {
      map.fitBounds(zoneShape.getBounds(), { padding: [24, 24] });
    }
  }, [lat, lng, zone, readOnly]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        style={{ height }}
        className="w-full rounded-xl border border-slate-200 overflow-hidden z-0"
      />
      {!readOnly && (
        <p className="text-xs text-slate-400">
          {t("Click on the map or drag the pin to set the pickup point coordinates.")}
        </p>
      )}
    </div>
  );
}

/**
 * Interactive Zone map editor (circle center+radius or polygon vertices).
 */
export function ZoneMapPicker({
  zoneType,
  center,
  radius,
  points,
  onCenterChange,
  onPointsChange,
  height = "360px",
  readOnly = false,
}) {
  const t = useT();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const stateRef = useRef({
    zoneType,
    points,
    onCenterChange,
    onPointsChange,
  });

  useEffect(() => {
    stateRef.current = { zoneType, points, onCenterChange, onPointsChange };
  }, [zoneType, points, onCenterChange, onPointsChange]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 12,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layerGroup;

    if (!readOnly) {
      map.on("click", (e) => {
        const {
          zoneType: zt,
          points: curPts,
          onCenterChange: setCenter,
          onPointsChange: setPoints,
        } = stateRef.current;

        const clicked = {
          lat: roundCoord(e.latlng.lat),
          lng: roundCoord(e.latlng.lng),
        };

        if (zt === "circle") {
          setCenter?.(clicked);
        } else if (zt === "polygon") {
          const list = Array.isArray(curPts) ? [...curPts] : [];
          const emptyIdx = list.findIndex((p) => !toPair(p));
          if (emptyIdx !== -1) {
            list[emptyIdx] = clicked;
            setPoints?.(list);
          } else {
            setPoints?.([...list, clicked]);
          }
        }
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync circle or polygon layers
  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (zoneType === "circle") {
      const c = toPair(center);
      if (c) {
        const r = Number(radius);
        if (Number.isFinite(r) && r > 0) {
          const circle = L.circle(c, {
            radius: r,
            color: "#1D4E89",
            fillColor: "#29A8E0",
            fillOpacity: 0.18,
            weight: 2,
          }).addTo(layer);
          map.fitBounds(circle.getBounds(), { padding: [24, 24], maxZoom: 16 });
        } else {
          map.panTo(c);
        }

        const marker = L.marker(c, {
          draggable: !readOnly,
          icon: makePinIcon("C"),
        }).addTo(layer);

        if (!readOnly) {
          marker.on("dragend", () => {
            const p = marker.getLatLng();
            stateRef.current.onCenterChange?.({
              lat: roundCoord(p.lat),
              lng: roundCoord(p.lng),
            });
          });
        }
      }
    } else if (zoneType === "polygon") {
      const rawList = Array.isArray(points) ? points : [];
      const validPairs = [];

      rawList.forEach((pt, idx) => {
        const pair = toPair(pt);
        if (!pair) return;
        validPairs.push(pair);

        const marker = L.marker(pair, {
          draggable: !readOnly,
          icon: makePinIcon(idx + 1),
        }).addTo(layer);

        if (!readOnly) {
          marker.on("dragend", () => {
            const p = marker.getLatLng();
            const next = [...(stateRef.current.points || [])];
            next[idx] = { lat: roundCoord(p.lat), lng: roundCoord(p.lng) };
            stateRef.current.onPointsChange?.(next);
          });
        }
      });

      if (validPairs.length >= 3) {
        const poly = L.polygon(validPairs, {
          color: "#1D4E89",
          fillColor: "#29A8E0",
          fillOpacity: 0.18,
          weight: 2,
        }).addTo(layer);
        map.fitBounds(poly.getBounds(), { padding: [24, 24], maxZoom: 16 });
      } else if (validPairs.length === 2) {
        L.polyline(validPairs, {
          color: "#1D4E89",
          weight: 2,
          dashArray: "4 4",
        }).addTo(layer);
      } else if (validPairs.length === 1) {
        map.panTo(validPairs[0]);
      }
    }
  }, [zoneType, center, radius, points, readOnly]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        style={{ height }}
        className="w-full rounded-xl border border-slate-200 overflow-hidden z-0"
      />
      {!readOnly && (
        <p className="text-xs text-slate-400">
          {zoneType === "circle"
            ? t("Click on the map or drag the center pin to move the zone center.")
            : t("Click on the map to add polygon vertices, or drag numbered pins to adjust.")}
        </p>
      )}
    </div>
  );
}
