import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, RefreshCw } from "lucide-react";
import api from "@/api/axios";
import PageTitle from "@/components/PageTitle";
import SelectBox from "@/components/SelectBox";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { unwrap, unwrapList } from "@/lib/response";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

const stopTone = { pending: "gray", approaching: "amber", arrived: "blue", completed: "green" };
const dotClass = {
  completed: "bg-emerald-500 border-emerald-500 text-white",
  arrived: "bg-blue-600 border-blue-600 text-white",
  approaching: "bg-amber-50 border-primary text-slate-700",
  pending: "bg-white border-slate-300 text-slate-500",
};
const time = (iso) =>
  iso ? new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "–";
const POLL_MS = 10000;

// Live track + alerts for one trip (contract 2.15). Polls every 10 s while in progress.
export default function TripTrack() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pick = usePick();
  const [stopFilter, setStopFilter] = useState("");

  const trackQuery = useQuery({
    queryKey: ["trip-track", id],
    queryFn: async () => {
      try {
        return unwrap((await api.get(`${API}/trips/${id}/track`)).data);
      } catch (error) {
        if (error?.response?.status === 409) return { notStarted: true }; // trip not started yet
        throw error;
      }
    },
    refetchInterval: (query) => (query.state.data?.tripStatus === "inProgress" ? POLL_MS : false),
  });
  const track = trackQuery.data;
  const live = track?.tripStatus === "inProgress";

  const alertsQuery = useQuery({
    queryKey: ["trip-alerts", id, stopFilter],
    queryFn: async () => {
      const res = await api.get(`${API}/trips/${id}/alerts`, {
        params: stopFilter ? { pickupPointId: stopFilter } : {},
      });
      return unwrapList(res.data).items;
    },
    enabled: !!track && !track.notStarted,
    refetchInterval: live ? POLL_MS : false,
  });
  const alerts = alertsQuery.data || [];

  const refresh = () => {
    trackQuery.refetch();
    alertsQuery.refetch();
  };

  const head = (
    <PageTitle title="Trip track" subtitle={track?.tripStatus ? `Status: ${track.tripStatus}` : undefined}>
      {live && <StatusBadge tone="blue">Live, refreshing every 10 s</StatusBadge>}
      <Button variant="outline" className="gap-2" onClick={refresh}>
        <RefreshCw className="h-4 w-4" /> Refresh
      </Button>
      <Button variant="ghost" className="gap-2" onClick={() => navigate("/trips")}>
        <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> Back to trips
      </Button>
    </PageTitle>
  );

  if (trackQuery.isLoading) return <div className="container mx-auto py-10 space-y-6">{head}<LoadingSpinner className="py-24" /></div>;

  const empty = (msg) => (
    <div className="container mx-auto py-10 space-y-6">
      {head}
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center text-sm text-slate-400">{msg}</div>
    </div>
  );
  if (track?.notStarted) return empty("This trip hasn’t started yet. The track appears once the driver or coordinator starts it.");
  if (!track) return empty("No track available for this trip.");

  const points = [...(track.pickupPoints || [])].sort((a, b) => a.order - b.order);
  const stopOptions = points.map((p) => ({
    value: String(p.pickupPointId),
    label: `${p.order}. ${pick(p, "pickupPointName")}`,
  }));

  return (
    <div className="container mx-auto py-10 space-y-6">
      {head}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Stops
              <StatusBadge tone={track.tripStatus === "finished" ? "green" : "blue"}>{track.tripStatus}</StatusBadge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="relative">
              {points.map((p, i) => {
                const current = p.pickupPointId === track.currentPickupPointId;
                return (
                  <li key={p.pickupPointId} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < points.length - 1 && (
                      <span className="absolute start-4 top-9 bottom-0 w-0.5 bg-slate-200" />
                    )}
                    <span className={cn("z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold", dotClass[p.status] || dotClass.pending)}>
                      {p.order}
                    </span>
                    <div className={cn("flex flex-1 flex-wrap items-center gap-x-3 gap-y-1", current && "rounded-lg border border-primary bg-white px-3 py-1.5 -mt-1.5")}>
                      <strong className="text-sm text-slate-800">{pick(p, "pickupPointName")}</strong>
                      <StatusBadge tone={stopTone[p.status]}>{p.status}</StatusBadge>
                      <span className="basis-full text-xs text-slate-400">
                        Arrived {time(p.arrivedAt)} · Left {time(p.completedAt)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <CardTitle>Alerts</CardTitle>
            <div className="w-56">
              <SelectBox allLabel="All stops" options={stopOptions} value={stopFilter} onChange={setStopFilter} />
            </div>
          </CardHeader>
          <CardContent className="divide-y p-0">
            {alerts.length === 0 ? (
              <p className="py-12 text-center text-sm text-slate-400">No alerts yet.</p>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="space-y-1 px-6 py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge tone={a.alertType === "arrived" ? "blue" : "amber"}>{a.alertType}</StatusBadge>
                    <strong className="text-sm">{a.order}. {pick(a, "pickupPointName")}</strong>
                    <span className="text-xs text-slate-400">· {time(a.createdAt)}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {a.alertType === "arrived" ? "The bus is at this pickup point" : "The bus is one pickup point away"}
                  </p>
                  {(a.students || []).map((s) => (
                    <div key={s.id} className="text-sm">
                      {s.name} <span className="text-xs text-slate-400">{s.parentNum}</span>
                    </div>
                  ))}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
