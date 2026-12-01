import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { unwrap } from "@/lib/response";

// Edit pages: GET `${url}/${id}` (detail has the full data). Disabled on add.
export const useRecord = (key, url, id) => {
  const query = useQuery({
    queryKey: [key, id],
    queryFn: async () => {
      const res = await api.get(`${url}/${id}`);
      const record = unwrap(res.data);
      return record ? { ...record, id: record.id ?? id } : null;
    },
    enabled: !!id,
  });
  return { record: query.data, isFetching: !!id && query.isLoading };
};
