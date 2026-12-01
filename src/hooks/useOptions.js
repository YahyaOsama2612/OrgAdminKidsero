import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { unwrapList } from "@/lib/response";
import useLangStore, { pickValue } from "@/store/useLangStore";

// Select options from a list endpoint -> [{ value, label, raw }]
// label(o, pick) builds the text; defaults to the (bilingual) name.
export const useOptions = (url, { params = {}, label, enabled = true } = {}) => {
  const lang = useLangStore((s) => s.lang);
  const { data = [], isLoading } = useQuery({
    queryKey: ["options", url, params],
    queryFn: async () => {
      const res = await api.get(url, { params: { limit: 100, ...params } });
      return unwrapList(res.data).items;
    },
    enabled: !!url && enabled,
  });

  const options = useMemo(() => {
    const pick = (obj, key) => pickValue(lang, obj, key);
    return data.map((o) => ({
      value: String(o.id),
      label: label ? label(o, pick) : pick(o, "name"),
      raw: o,
    }));
    // `label` is usually an inline function; options only depend on data + language
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, lang]);

  return { options, isLoading };
};
