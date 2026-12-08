// Same header style as GenericDataTable, for pages that are not a table
import { useT } from "@/store/useLangStore";

export default function PageTitle({ title, subtitle, children }) {
  const t = useT();
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-100">
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 flex items-center justify-center rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 text-primary shadow-sm border border-primary/10 shrink-0">
          <span className="text-xl font-black uppercase">{title?.[0]}</span>
        </div>
        <div className="space-y-0.5">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight dark:text-slate-100">
            {t(title)}
          </h2>
          {subtitle && (
            <p className="text-xs text-slate-400 font-medium">{t(subtitle)}</p>
          )}
        </div>
      </div>
      {children && (
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      )}
    </div>
  );
}
