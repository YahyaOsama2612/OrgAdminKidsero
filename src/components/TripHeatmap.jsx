import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.heat";
import { Flame, MapPinned } from "lucide-react";
import api from "@/api/axios";
import { API } from "@/config/api";
import { unwrapList } from "@/lib/response";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useTripSocketLocations } from "@/hooks/useTripSocket";

const DEFAULT_CENTER = [30.0444, 31.2357];

const busIcon = L.divIcon({
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
  html: '<div style="width:36px;height:36px;border-radius:50%;background:#1D4E89;color:#fff;border:3px solid #fff;box-shadow:0 2px 8px rgba(15,23,42,.45);display:flex;align-items:center;justify-content:center;font-size:18px">🚌</div>',
});

const locationFromTrack = (track) => {
  const location = track?.currentLocation;
  const lat = location?.lat ?? track?.lat;
  const lng = location?.lng ?? track?.lng;
  return Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
    ? [Number(lat), Number(lng)]
    : null;
};

export default function TripHeatmap() {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const heatLayerRef = useRef(null);
  const busLayerRef = useRef(null);

  const query = useQuery({
    queryKey: ["trip-heatmap"],
    queryFn: async () => {
      const response = await api.get(`${API}/trips`, {
        params: { status: "inProgress", limit: 100 },
      });
      const trips = unwrapList(response.data).items;
      const tracks = await Promise.all(
        trips.map(async (trip) => {
          try {
            const trackResponse = await api.get(`${API}/trips/${trip.id}/track`);
            return {
              tripId: trip.id,
              point: locationFromTrack(trackResponse.data?.data),
            };
          } catch (error) {
            if (error?.response?.status === 409) {
              return { tripId: trip.id, point: null };
            }
            throw error;
          }
        }),
      );
      return tracks;
    },
    refetchInterval: 30_000,
  });

  const tripIds = useMemo(
    () => (query.data || []).map(({ tripId }) => tripId),
    [query.data],
  );
  const liveLocations = useTripSocketLocations(tripIds);
  const points = useMemo(() => {
    const activeTripIds = new Set(tripIds.map(String));
    const locations = new Map(
      (query.data || [])
        .filter(({ point }) => point)
        .map(({ tripId, point }) => [String(tripId), point]),
    );

    Object.entries(liveLocations).forEach(([tripId, location]) => {
      if (activeTripIds.has(tripId)) {
        locations.set(tripId, [location.lat, location.lng]);
      }
    });

    return [...locations.values()];
  }, [query.data, liveLocations, tripIds]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return undefined;

    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 11,
      scrollWheelZoom: false,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);
    mapRef.current = map;
    busLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      busLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current);
      heatLayerRef.current = null;
    }

    busLayerRef.current?.clearLayers();

    if (points.length === 0) return;

    const heatPoints = points.map(([lat, lng]) => [lat, lng, 0.85]);
    heatLayerRef.current = L.heatLayer(heatPoints, {
      radius: 32,
      blur: 24,
      maxZoom: 17,
      gradient: {
        0.2: "#29A8E0",
        0.45: "#1D4E89",
        0.7: "#F59E0B",
        1: "#EF4444",
      },
    }).addTo(map);

    points.forEach(([lat, lng]) => {
      L.marker([lat, lng], { icon: busIcon, zIndexOffset: 1000 })
        .bindTooltip("Live bus location")
        .addTo(busLayerRef.current);
    });

    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [35, 35], maxZoom: 14 });
  }, [points]);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-orange-500" />
          Active trip heatmap
        </CardTitle>
        <span className="text-xs text-slate-400">
          {query.data ? `${points.length} live locations` : ""}
        </span>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <div
            ref={mapContainerRef}
            className="h-80 w-full overflow-hidden rounded-xl border border-slate-200"
          />
          {query.isLoading && (
            <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-white/80">
              <LoadingSpinner />
            </div>
          )}
          {query.isError && (
            <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-red-50/95 text-sm text-red-600">
              Could not load active trip locations.
            </div>
          )}
          {!query.isLoading && !query.isError && points.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-50/95 text-sm text-slate-400">
              <MapPinned className="h-6 w-6" />
              No active trip locations are available.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
