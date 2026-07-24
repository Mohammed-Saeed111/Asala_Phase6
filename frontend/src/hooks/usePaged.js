import { useState, useEffect, useCallback } from "react";
export function usePaged(fetcher, deps = []) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const load = useCallback(async (page = 1) => {
    setLoading(true); setError(null);
    try { const res = await fetcher(page); setItems(res.items || []); setPagination(res.pagination || { page, totalPages: 1 }); }
    catch (e) { setError(e.response?.data?.message || e.message); }
    finally { setLoading(false); }
  }, deps); // eslint-disable-line
  useEffect(() => { load(1); }, [load]);
  return { items, pagination, loading, error, reload: () => load(pagination.page), goToPage: load, setItems };
}
