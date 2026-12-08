import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import {
  Activity, CheckCircle2, XCircle, Route as RouteIcon, Bus, UserRound, UserCheck, GraduationCap,
} from "lucide-react";
import api from "@/api/axios";
import PageTitle from "@/components/PageTitle";
import SelectBox from "@/components/SelectBox";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { unwrap } from "@/lib/response";
import { TRIP_STATUSES } from "@/config/options";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

function StatCard({ label, value, icon: Icon, tone = "bg-primary/10 text-primary" }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`h-11 w-11 rounded-2xl flex items-center justify-center ${tone}`}>
          <Icon size={20} />
        </div>
        <div>
          <div className="text-2xl font-black text-slate-800">{value ?? "–"}</div>
          <div className="text-xs font-medium text-slate-500">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function BarCard({ title, data }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" tickLine={false} axisLine={false} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: "rgba(245,179,1,0.08)" }} />
            <Bar dataKey="value" name="Trips" fill="#f5b301" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const t = useT();
  const [q, setQ] = useState({ startDate: "", endDate: "", tripStatus: "" });
  const params = Object.fromEntries(Object.entries(q).filter(([, v]) => v));

  const { data: d, isLoading } = useQuery({
    queryKey: ["dashboard", params],
    queryFn: async () => unwrap((await api.get(`${API}/dashboard`, { params })).data),
  });

  const byStatus = Object.entries(d?.tripsByStatus || {}).map(([name, value]) => ({ name: t(name), value }));
  const byTime = [
    { name: t("Morning"), value: d?.morningRides || 0 },
    { name: t("Afternoon"), value: d?.afternoonRides || 0 },
  ];

  return (
    <div className="container mx-auto py-10 space-y-6">
      <PageTitle title="Dashboard" subtitle="Your organization at a glance">
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">{t("From")}</Label>
          <Input type="date" className="h-10 bg-white" value={q.startDate}
            onChange={(e) => setQ({ ...q, startDate: e.target.value })} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-slate-500">{t("To")}</Label>
          <Input type="date" className="h-10 bg-white" value={q.endDate}
            onChange={(e) => setQ({ ...q, endDate: e.target.value })} />
        </div>
        <div className="w-48 space-y-1">
          <Label className="text-xs text-slate-500">{t("Trip status")}</Label>
          <SelectBox allLabel="All trip statuses" options={TRIP_STATUSES} value={q.tripStatus}
            onChange={(v) => setQ({ ...q, tripStatus: v })} />
        </div>
      </PageTitle>

      {isLoading || !d ? (
        <LoadingSpinner className="py-24" />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard label={t("Active rides")} value={d.activeRides} icon={Activity} />
            <StatCard label={t("Completed rides")} value={d.completedRides} icon={CheckCircle2} tone="bg-emerald-50 text-emerald-600" />
            <StatCard label={t("Canceled rides")} value={d.canceledRides} icon={XCircle} tone="bg-red-50 text-red-600" />
            <StatCard label={t("Routes")} value={d.routes} icon={RouteIcon} />
            <StatCard label={t("Vehicles")} value={d.vehiclesNum} icon={Bus} />
            <StatCard label={t("Drivers")} value={d.driversNum} icon={UserRound} />
            <StatCard label={t("Coordinators")} value={d.coordinatorsNum} icon={UserCheck} />
            <StatCard label={t("Students")} value={d.studentsNum} icon={GraduationCap} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BarCard title={t("Trips by status")} data={byStatus} />
            <BarCard title={t("Morning vs afternoon")} data={byTime} />
          </div>
        </>
      )}
    </div>
  );
}
