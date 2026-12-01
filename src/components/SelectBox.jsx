import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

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
  return (
    <Select
      value={value ? String(value) : allLabel ? ALL : ""}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
      disabled={disabled}
    >
      <SelectTrigger className={cn("h-10 w-full bg-white", className)}>
        <SelectValue placeholder={allLabel || placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allLabel && <SelectItem value={ALL}>{allLabel}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o.value} value={String(o.value)}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
