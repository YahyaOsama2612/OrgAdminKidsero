import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import { unwrapList } from "@/lib/response";

const clean = (obj) =>
  Object.fromEntries(Object.entries(obj || {}).filter(([, v]) => v !== "" && v != null));

// Server-side list (contract 0.4): page, limit, debounced search and filters.
// Feeds GenericDataTable's `serverPagination` / `onPageChange` / `onSearch`.
// The query key starts with `key`, so usePost/useUpdate/useDelete(…, key) refresh it.
export const usePaginatedList = (key, url, filters = {}, initialLimit = 15) => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  // new filters -> back to page 1 (adjusting state during render, no effect needed)
  const filterKey = JSON.stringify(clean(filters));
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey);
  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey);
    setPage(1);
  }

  const params = { page, limit, search: q, ...clean(filters) };

  const query = useQuery({
    queryKey: [key, clean(params)],
    queryFn: async () => {
      const res = await api.get(url, { params: clean(params) });
      return unwrapList(res.data);
    },
    placeholderData: keepPreviousData,
  });

  const p = query.data?.pagination;
  const serverPagination = p
    ? { page: p.page, limit: p.limit || limit, total: p.total, totalPages: p.totalPages }
    : undefined;
  const onLimitChange = (l) => {
    setLimit(l);
    setPage(1);
  };
  return {
    // spread into GenericDataTable: <GenericDataTable {...list.tableProps} … />
    tableProps: {
      data: query.data?.items || [],
      isLoading: query.isLoading,
      serverPagination,
      onPageChange: setPage,
      onLimitChange,
      onSearch: setSearch,
      sortByDate: false,
    },
    rows: query.data?.items || [],
    isLoading: query.isLoading,
    serverPagination,
  };
};
