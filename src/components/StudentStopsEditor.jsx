import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import SelectBox from "./SelectBox";
import { useOptions } from "@/hooks/useOptions";
import { unwrap } from "@/lib/response";
import { usePick, useT } from "@/store/useLangStore";
import { API } from "@/config/api";

// Trip students (contract 2.14): each selected student is assigned to one
// pickup point of the chosen route. value = [{ studentId, pickupPointId }]
export default function StudentStopsEditor({ value, onChange, routeId }) {
  const pick = usePick();
  const t = useT();
  const selected = useMemo(() => (Array.isArray(value) ? value : []), [value]);
  const [q, setQ] = useState("");
  const { options: students } = useOptions(`${API}/students`, {
    label: (o, pick) => `${pick(o, "name")} (${o.studentCode})`,
  });

  const { data: route } = useQuery({
    queryKey: ["route", routeId],
    queryFn: async () => unwrap((await api.get(`${API}/route/${routeId}`)).data),
    enabled: !!routeId,
  });
  const stops = useMemo(
    () =>
      [...(route?.pickupPoints || [])]
        .sort((a, b) => a.order - b.order)
        .map((p) => ({
          value: String(p.pickupPointId),
          label: `${p.order}. ${pick(p, "pickupPointName")}`,
        })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [route],
  );

  // Changing the route clears assignments that are not stops of the new route
  useEffect(() => {
    if (!routeId || !stops.length) return;
    const stale = selected.some(
      (v) => v.pickupPointId && !stops.find((s) => s.value === String(v.pickupPointId)),
    );
    if (stale) {
      onChange(
        selected.map((v) =>
          stops.find((s) => s.value === String(v.pickupPointId)) ? v : { ...v, pickupPointId: "" },
        ),
      );
    }
  }, [stops]); // eslint-disable-line react-hooks/exhaustive-deps

  const get = (id) => selected.find((v) => String(v.studentId) === id);
  const toggle = (id) =>
    onChange(
      get(id)
        ? selected.filter((v) => String(v.studentId) !== id)
        : [...selected, { studentId: id, pickupPointId: "" }],
    );
  const assign = (id, pickupPointId) =>
    onChange(selected.map((v) => (String(v.studentId) === id ? { ...v, pickupPointId } : v)));
  const shown = students.filter((o) => o.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-3">
      <Input placeholder={t("Search students")} value={q} onChange={(e) => setQ(e.target.value)} />
      {!routeId && (
        <p className="text-xs text-slate-400">
          {t("Choose a route first, then assign each student to one of its stops.")}
        </p>
      )}
      <div className="max-h-72 overflow-y-auto rounded-xl border divide-y bg-white">
        {shown.map((o) => (
          <div key={o.value} className="grid grid-cols-1 md:grid-cols-2 items-center gap-3 px-4 py-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <Checkbox checked={!!get(o.value)} onCheckedChange={() => toggle(o.value)} />
              {o.label}
            </label>
            {get(o.value) && (
              <SelectBox
                placeholder={t("Pickup point")}
                options={stops}
                value={get(o.value).pickupPointId}
                onChange={(v) => assign(o.value, v)}
                disabled={!routeId}
              />
            )}
          </div>
        ))}
        {shown.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-slate-400">{t("No students found.")}</p>
        )}
      </div>
      <p className="text-xs text-slate-400">{selected.length} {t("selected")}</p>
    </div>
  );
}
