import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SelectBox from "./SelectBox";
import { useOptions } from "@/hooks/useOptions";
import { API } from "@/config/api";
import { useT } from "@/store/useLangStore";

// Ordered stop list for routes: value = [{ pickupPointId }] (order = list position)
export default function StopsEditor({ value, onChange }) {
  const t = useT();
  const stops = Array.isArray(value) ? value : [];
  const { options } = useOptions(`${API}/pickup-points`, {
    label: (o, pick) => pick(o, "pickupPointName"),
  });

  const move = (i, d) => {
    const a = [...stops];
    const j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    onChange(a);
  };

  return (
    <div className="space-y-3">
      {stops.map((s, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
            {i + 1}
          </span>
          <div className="flex-1">
            <SelectBox
              placeholder={t("Choose pickup point")}
              options={options}
              value={s.pickupPointId}
              onChange={(v) => onChange(stops.map((x, j) => (j === i ? { ...x, pickupPointId: v } : x)))}
            />
          </div>
          <Button type="button" variant="ghost" size="icon" onClick={() => move(i, -1)} disabled={i === 0} title={t("Move up")}>
            <ArrowUp className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={() => move(i, 1)} disabled={i === stops.length - 1} title={t("Move down")}>
            <ArrowDown className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" className="text-slate-500 hover:text-red-600"
            onClick={() => onChange(stops.filter((_, j) => j !== i))} title={t("Remove")}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" className="gap-2"
        onClick={() => onChange([...stops, { pickupPointId: "" }])}>
        <Plus className="h-4 w-4" /> {t("Add stop")}
      </Button>
    </div>
  );
}
