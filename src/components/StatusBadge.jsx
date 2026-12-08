import { cn } from "@/lib/utils";
import { useT } from "@/store/useLangStore";

const tones = {
  green: "bg-emerald-50 text-emerald-600",
  gray: "bg-slate-100 text-slate-500",
  blue: "bg-blue-50 text-blue-600",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-600",
};

// Pill used in table cells: <StatusBadge tone="green">active</StatusBadge>
export default function StatusBadge({ tone = "gray", children }) {
  const t = useT();
  return (
    <span
      className={cn(
        "text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full whitespace-nowrap",
        tones[tone] || tones.gray,
      )}
    >
      {typeof children === "string" ? t(children) : children}
    </span>
  );
}
