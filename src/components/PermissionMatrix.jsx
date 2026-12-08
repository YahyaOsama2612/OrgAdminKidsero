import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { unwrapList } from "@/lib/response";
import { Checkbox } from "@/components/ui/checkbox";
import LoadingSpinner from "./LoadingSpinner";
import { useT } from "@/store/useLangStore";

// Role permissions (contract 1.11/1.12). value = [{ name, actions: [] }]
// `endpoint` returns every permission with its possible actions.
export default function PermissionMatrix({ endpoint, value, onChange }) {
  const t = useT();
  const current = Array.isArray(value) ? value : [];
  const { data: all = [], isLoading } = useQuery({
    queryKey: ["role-permissions", endpoint],
    queryFn: async () => unwrapList((await api.get(endpoint)).data).items,
  });

  const has = (n, a) => current.find((p) => p.name === n)?.actions?.includes(a);
  const toggle = (n, a) => {
    const cur = current.find((p) => p.name === n)?.actions || [];
    const next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a];
    onChange([
      ...current.filter((p) => p.name !== n),
      ...(next.length ? [{ name: n, actions: next }] : []),
    ]);
  };
  const toggleRow = (p) => {
    const full = (p.actions || []).every((a) => has(p.name, a));
    onChange([
      ...current.filter((x) => x.name !== p.name),
      ...(full ? [] : [{ name: p.name, actions: [...p.actions] }]),
    ]);
  };

  if (isLoading) return <LoadingSpinner className="py-6" />;

  return (
    <div className="rounded-xl border divide-y bg-white">
      {all.map((p) => (
        <div key={p.name} className="flex flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <button
            type="button"
            onClick={() => toggleRow(p)}
            className="w-44 text-left font-semibold text-slate-700 hover:text-primary"
            title={t("Toggle all")}
          >
            {t(p.name)}
          </button>
          {(p.actions || []).map((a) => (
            <label key={a} className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
              <Checkbox checked={!!has(p.name, a)} onCheckedChange={() => toggle(p.name, a)} />
              {t(a)}
            </label>
          ))}
        </div>
      ))}
      {all.length === 0 && (
        <p className="px-4 py-6 text-sm text-slate-400 text-center">{t("No permissions returned by the server.")}</p>
      )}
    </div>
  );
}
