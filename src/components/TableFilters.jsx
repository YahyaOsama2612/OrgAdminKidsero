import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import SelectBox from "./SelectBox";
import { useOptions } from "@/hooks/useOptions";
import { useT } from "@/store/useLangStore";

// One filter: { key, label, type: "select" | "text" | "date", options?, endpoint?, optionLabel? }
function FilterField({ f, value, onChange }) {
  const t = useT();
  const { options: loaded } = useOptions(f.endpoint, {
    label: f.optionLabel,
    enabled: f.type === "select" && !f.options,
  });

  if (f.type === "select") {
    return (
      <SelectBox
        allLabel={t(f.label)}
        options={f.options || loaded}
        value={value}
        onChange={onChange}
      />
    );
  }
  return (
    <Input
      type={f.type || "text"}
      placeholder={t(f.label)}
      title={t(f.label)}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      className="h-10 bg-white"
    />
  );
}

// Filter bar shown above GenericDataTable; values go to usePaginatedList(…, filters)
export default function TableFilters({ filters = [], value, onChange }) {
  const t = useT();
  if (!filters.length) return null;
  const active = Object.values(value || {}).some((v) => v !== "" && v != null);
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
      {filters.map((f) => (
        <div key={f.key} className="w-full sm:w-52 space-y-1">
          {f.type === "date" && (
            <Label className="text-xs text-slate-500">{t(f.label)}</Label>
          )}
          <FilterField
            f={f}
            value={value?.[f.key]}
            onChange={(v) => onChange({ ...value, [f.key]: v })}
          />
        </div>
      ))}
      {active && (
        <Button variant="ghost" className="h-10 gap-1" onClick={() => onChange({})}>
          <X className="h-4 w-4" /> {t("Clear")}
        </Button>
      )}
    </div>
  );
}
