import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import useAuthStore from "@/store/useAuthStore";

const SOCKET_URL = import.meta.env.VITE_BASE_URL?.trim() || undefined;

// Connects to the backend Socket.IO server (contract 0.10) for live trip tracking.
export function useTripSocket(tripId, enabled = true) {
  const token = useAuthStore((s) => s.token);
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);
  const [location, setLocation] = useState(null);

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
      if (!payload || String(payload.tripId) !== String(tripId)) return;
      setLocation({
        lat: payload.lat,
        lng: payload.lng,
        recordedAt: payload.recordedAt,
      });
    };

    const onStatus = (payload) => {
      if (!payload || String(payload.tripId) !== String(tripId)) return;
      queryClient.invalidateQueries({ queryKey: ["trip-track", tripId] });
      queryClient.invalidateQueries({ queryKey: ["trip-alerts", tripId] });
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
