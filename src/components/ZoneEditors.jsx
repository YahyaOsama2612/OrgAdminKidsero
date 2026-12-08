import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { useT } from "@/store/useLangStore";

const num = (v) => (v === "" ? "" : Number(v));

// { lat, lng }
export function LatLngInput({ value, onChange }) {
  const t = useT();
  const v = value || { lat: "", lng: "" };
  return (
    <div className="grid grid-cols-2 gap-3">
      <Input type="number" step="any" placeholder={t("Latitude")} value={v.lat ?? ""}
        onChange={(e) => onChange({ ...v, lat: num(e.target.value) })} />
      <Input type="number" step="any" placeholder={t("Longitude")} value={v.lng ?? ""}
        onChange={(e) => onChange({ ...v, lng: num(e.target.value) })} />
    </div>
  );
}

// Polygon: [{ lat, lng }], at least 3 points
export function PointsEditor({ value, onChange }) {
  const t = useT();
  const pts = value?.length
    ? value
    : [{ lat: "", lng: "" }, { lat: "", lng: "" }, { lat: "", lng: "" }];
  const set = (i, p) => onChange(pts.map((x, j) => (j === i ? p : x)));
  return (
    <div className="space-y-3">
      {pts.map((p, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="w-6 text-center font-mono text-xs text-slate-400">{i + 1}</span>
          <div className="flex-1"><LatLngInput value={p} onChange={(n) => set(i, n)} /></div>
          <Button type="button" variant="ghost" size="icon" disabled={pts.length <= 3}
            onClick={() => onChange(pts.filter((_, j) => j !== i))}
            className="text-slate-500 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="gap-2"
        onClick={() => onChange([...pts, { lat: "", lng: "" }])}>
        <Plus className="h-4 w-4" /> {t("Add point")}
      </Button>
      <p className="text-xs text-slate-400">{t("A polygon needs at least 3 points.")}</p>
    </div>
  );
}
