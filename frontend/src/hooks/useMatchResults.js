import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebouncedValue } from './useDebouncedValue';

/**
 * Shared data layer for Browse and Search - both are the same matching
 * engine underneath (the backend unified them behind one query builder;
 * this is the frontend analog). Handles: debounced filter changes (so
 * dragging a range slider doesn't fire a request per pixel), filters
 * reflected in the URL query string (shareable, survives refresh - per
 * DESIGN.md §11.5), in-flight request cancellation on param change or
 * unmount, and resetting to page 1 whenever a filter changes.
 *
 * @param {object} defaultFilters
 * @param {(params: URLSearchParams) => object} parseFilters - URL -> filters
 * @param {(filters: object, page: number) => object} buildParams - filters -> query params (and URL)
 * @param {(params: object) => Promise<{profiles, pagination}>} fetchFn
 */
export function useMatchResults({ defaultFilters, parseFilters, buildParams, fetchFn, debounceMs = 400 }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => parseFilters(searchParams));
  const [page, setPage] = useState(() => Number(searchParams.get('page')) || 1);
  const [profiles, setProfiles] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('loading');

  const debouncedFilters = useDebouncedValue(filters, debounceMs);
  const abortRef = useRef(null);

  const updateFilters = useCallback((partial) => {
    setFilters((f) => ({ ...f, ...partial }));
    setPage(1);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
    setPage(1);
    // defaultFilters is expected to be a stable reference from the caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchResults = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    const params = buildParams(debouncedFilters, page);
    setSearchParams(params, { replace: true });

    fetchFn(params)
      .then((data) => {
        if (controller.signal.aborted) return;
        setProfiles(data.profiles || []);
        setPagination(data.pagination || null);
        setStatus('success');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setStatus('error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedFilters, page]);

  useEffect(() => {
    fetchResults();
    return () => abortRef.current?.abort();
  }, [fetchResults]);

  return {
    filters,
    updateFilters,
    resetFilters,
    page,
    setPage,
    profiles,
    pagination,
    status,
    refetch: fetchResults,
  };
}
