import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import useAuthStore from "@/store/useAuthStore";

const SOCKET_URL = import.meta.env.VITE_BASE_URL?.trim() || undefined;

const payloadData = (payload) =>
  payload?.data && typeof payload.data === "object" ? payload.data : payload;

const payloadTripIds = (payload) => {
  const data = payloadData(payload);
  return [
    payload?.tripId,
    payload?.trip_id,
    payload?.scheduleId,
    payload?.schedule_id,
    data?.tripId,
    data?.trip_id,
    data?.scheduleId,
    data?.schedule_id,
  ].filter((value) => value != null);
};

const payloadMatchesTrip = (payload, tripId) => {
  const ids = payloadTripIds(payload);
  return ids.length === 0 ||
    ids.some((value) => String(value) === String(tripId));
};

const matchingTripId = (payload, tripIds) => {
  const ids = payloadTripIds(payload);
  return tripIds.find((tripId) =>
    ids.some((value) => String(value) === String(tripId)),
  );
};

const locationFromPayload = (payload) => {
  const data = payloadData(payload);
  const location = data?.location && typeof data.location === "object"
    ? data.location
    : data;
  const lat = location?.lat ?? location?.latitude;
  const lng = location?.lng ?? location?.longitude;

  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return null;

  return {
    lat: Number(lat),
    lng: Number(lng),
    recordedAt: location?.recordedAt ?? location?.recorded_at ?? data?.recordedAt ?? data?.recorded_at,
  };
};

// Connects to the backend Socket.IO server (contract 0.10) for live trip tracking.
export function useTripSocket(tripId, enabled = true) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const [locationState, setLocationState] = useState({
    tripId: null,
    location: null,
  });
  const location = locationState.tripId === tripId ? locationState.location : null;

  useEffect(() => {
    if (!enabled || !token || !tripId) return undefined;

    const socket = io(SOCKET_URL, {
      path: "/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
    });

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onLocation = (payload) => {
      if (!payloadMatchesTrip(payload, tripId)) return;

      const nextLocation = locationFromPayload(payload);
      if (nextLocation) {
        setLocationState({ tripId, location: nextLocation });
      }
    };

    const onStatus = (payload) => {
      if (!payloadMatchesTrip(payload, tripId)) return;

      queryClient.refetchQueries({
        queryKey: ["trip-track", tripId],
        exact: true,
        type: "active",
      });
      queryClient.refetchQueries({
        queryKey: ["trip-alerts", tripId],
        type: "active",
      });
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onDisconnect);
    socket.on("trip:location", onLocation);
    socket.on("trip:status", onStatus);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onDisconnect);
      socket.off("trip:location", onLocation);
      socket.off("trip:status", onStatus);
      socket.disconnect();
      setConnected(false);
    };
  }, [tripId, token, enabled, queryClient]);

  return { connected, location };
}

export function useTripSocketLocations(tripIds = [], enabled = true) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const [locations, setLocations] = useState({});
  const tripIdsKey = tripIds.map(String).sort().join(",");

  useEffect(() => {
    if (!enabled || !token) return undefined;

    const activeTripIds = tripIdsKey.split(",");
    const socket = io(SOCKET_URL, {
      path: "/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
    });

    const onLocation = (payload) => {
      const matchedTripId = matchingTripId(payload, activeTripIds);
      if (!matchedTripId) return;

      const nextLocation = locationFromPayload(payload);
      if (nextLocation) {
        setLocations((current) => ({
          ...current,
          [matchedTripId]: nextLocation,
        }));
      }
    };

    const onStatus = () => {
      queryClient.refetchQueries({
        queryKey: ["trip-heatmap"],
        exact: true,
        type: "active",
      });
      queryClient.refetchQueries({
        queryKey: ["trips"],
        type: "active",
      });
    };

    socket.on("trip:location", onLocation);
    socket.on("trip:status", onStatus);

    return () => {
      socket.off("trip:location", onLocation);
      socket.off("trip:status", onStatus);
      socket.disconnect();
    };
  }, [tripIdsKey, token, enabled, queryClient]);

  return locations;
}
