import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useT } from "@/store/useLangStore";

const ALL = "__all__";

// Simple shadcn select. `allLabel` adds an "All …" choice that maps to "".
export default function SelectBox({
  value,
  onChange,
  options = [],
  placeholder = "Select...",
  allLabel,
  className,
  disabled,
}) {
  const t = useT();
  const localizedAllLabel = allLabel ? t(allLabel) : allLabel;
  const localizedPlaceholder = t(placeholder);
  return (
    <Select
      value={value ? String(value) : allLabel ? ALL : ""}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
      disabled={disabled}
    >
      <SelectTrigger className={cn("h-10 w-full bg-white", className)}>
        <SelectValue placeholder={localizedAllLabel || localizedPlaceholder} />
      </SelectTrigger>
      <SelectContent>
        {localizedAllLabel && <SelectItem value={ALL}>{localizedAllLabel}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={String(o.value)}>
            {t(o.label)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
