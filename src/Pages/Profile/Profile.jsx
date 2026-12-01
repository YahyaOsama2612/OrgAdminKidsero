import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import PageTitle from "@/components/PageTitle";
import StatusBadge from "@/components/StatusBadge";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Card, CardContent } from "@/components/ui/card";
import { unwrap } from "@/lib/response";
import { usePick } from "@/store/useLangStore";
import { API } from "@/config/api";

// Organization profile (read only)
export default function Profile() {
  const pick = usePick();
  const { data: o, isLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => unwrap((await api.get(`${API}/profile`)).data),
  });

  if (isLoading || !o) return <LoadingSpinner className="py-24" />;

  const rows = [
    ["Email", o.email],
    ["Phone", o.phone],
    ["Address", pick(o, "address")],
    ["City", pick(o, "cityName")],
    ["Country", pick(o, "countryName")],
    ["Type", pick(o, "orgTypeName")],
    ["Collects cash itself", o.orgCollectCash ? "Yes" : "No"],
    ["Cutting date", o.cuttingDate || "Global default"],
    ["Due duration", o.dueDuration != null ? `${o.dueDuration} days` : "Global default"],
    ["Collect date", o.collectDate || "Global default"],
  ];

  return (
    <div className="container mx-auto py-10 max-w-3xl space-y-6">
      <PageTitle title="Profile" subtitle="Your organization details" />
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center gap-4">
            {o.logo ? (
              <img src={o.logo} alt="" className="h-16 w-16 rounded-2xl object-cover border" />
            ) : (
              <div className="h-16 w-16 rounded-2xl bg-primary/10" />
            )}
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-slate-800">{pick(o, "name")}</h3>
              <StatusBadge tone={o.status === "active" ? "green" : "gray"}>{o.status}</StatusBadge>
            </div>
          </div>
          <dl className="divide-y rounded-xl border">
            {rows.map(([k, v]) => (
              <div key={k} className="grid grid-cols-3 gap-4 px-4 py-3 text-sm">
                <dt className="font-medium text-slate-500">{k}</dt>
                <dd className="col-span-2 text-slate-800">{v || "–"}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
