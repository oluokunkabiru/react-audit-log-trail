import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  UseAuditTrailOptions,
  UseAuditTrailReturn,
  PaginatedResponse,
  AuditLogEntry,
  PaginationMeta,
} from '../types';
import { buildAuditQueryString } from '../utils/formatters';

async function defaultFetcher(
  url: string,
  headers: Record<string, string>,
): Promise<PaginatedResponse<AuditLogEntry>> {
  const response = await fetch(url, { headers });

  if (!response.ok) {
    throw new Error(`Audit API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

const DEFAULT_HEADERS = {};

export function useAuditTrail(options: UseAuditTrailOptions): UseAuditTrailReturn {
  const {
    endpoint,
    modelType,
    modelId,
    event,
    actorId,
    from,
    to,
    perPage = 20,
    headers = DEFAULT_HEADERS,
    fetcher = defaultFetcher,
  } = options;

  const [logs, setLogs]       = useState<AuditLogEntry[]>([]);
  const [meta, setMeta]       = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [page, setPage]       = useState(1);

  // Track the current fetch so stale responses can be discarded
  const abortRef = useRef<AbortController | null>(null);

  const fetch_ = useCallback(async (currentPage: number) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }

    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);

    const qs = buildAuditQueryString({
      model_type: modelType,
      model_id:   modelId,
      event,
      actor_id:   actorId,
      from,
      to,
      per_page:   perPage,
      page:       currentPage,
    });

    try {
      const data = await fetcher(`${endpoint}${qs}`, headers);
      setLogs(data.data);
      setMeta(data.meta);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unknown error fetching audit logs');
    } finally {
      setLoading(false);
    }
  }, [endpoint, modelType, modelId, event, actorId, from, to, perPage, headers, fetcher]);

  useEffect(() => {
    fetch_(page);
    return () => abortRef.current?.abort();
  }, [fetch_, page]);

  const refresh = useCallback(() => fetch_(page), [fetch_, page]);

  const hasNextPage = meta ? page < meta.last_page : false;
  const hasPrevPage = page > 1;

  const nextPage = useCallback(() => {
    if (hasNextPage) setPage(p => p + 1);
  }, [hasNextPage]);

  const prevPage = useCallback(() => {
    if (hasPrevPage) setPage(p => p - 1);
  }, [hasPrevPage]);

  return {
    logs,
    meta,
    loading,
    error,
    page,
    setPage,
    refresh,
    hasNextPage,
    hasPrevPage,
    nextPage,
    prevPage,
  };
}
