// ─── Core types ──────────────────────────────────────────────────────────────

export type AuditEvent = 'created' | 'updated' | 'deleted' | 'restored' | string;

export interface AuditActor {
  type: string;
  id: string;
  /** Optional: resolved display name — your API can include this */
  name?: string;
  avatar?: string;
}

export interface AuditLogEntry {
  id: string;
  event: AuditEvent;
  auditable_type: string;
  auditable_id: string;
  actor: AuditActor | null;
  actor_ip: string | null;
  tenant_id: string | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  url: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string; // ISO 8601
}

// ─── Diff types ───────────────────────────────────────────────────────────────

export type DiffLineType = 'added' | 'removed' | 'unchanged';

export interface DiffLine {
  field: string;
  type: DiffLineType;
  oldValue: unknown;
  newValue: unknown;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
}

// ─── Hook options ─────────────────────────────────────────────────────────────

export interface UseAuditTrailOptions {
  /** Base URL for the audit logs API endpoint */
  endpoint: string;
  /** Optional model type filter e.g. "App\\Models\\User" */
  modelType?: string;
  /** Optional model ID filter */
  modelId?: string | number;
  /** Filter by event type */
  event?: AuditEvent;
  /** Filter by actor ID */
  actorId?: string | number;
  /** ISO date string — only logs after this date */
  from?: string;
  /** ISO date string — only logs before this date */
  to?: string;
  /** Results per page */
  perPage?: number;
  /** Headers to include in requests (e.g. Authorization) */
  headers?: Record<string, string>;
  /** Fetch function override — useful for testing or custom clients */
  fetcher?: (url: string, headers: Record<string, string>) => Promise<PaginatedResponse<AuditLogEntry>>;
}

export interface UseAuditTrailReturn {
  logs: AuditLogEntry[];
  meta: PaginationMeta | null;
  loading: boolean;
  error: string | null;
  page: number;
  setPage: (page: number) => void;
  refresh: () => void;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  nextPage: () => void;
  prevPage: () => void;
}

// ─── Diff hook options ────────────────────────────────────────────────────────

export interface UseAuditDiffOptions {
  entry: AuditLogEntry | null;
}

export interface UseAuditDiffReturn {
  lines: DiffLine[];
  hasChanges: boolean;
  addedCount: number;
  removedCount: number;
  changedFields: string[];
}

// ─── Component props ──────────────────────────────────────────────────────────

export interface AuditTimelineProps {
  logs: AuditLogEntry[];
  loading?: boolean;
  error?: string | null;
  /** Render prop for each entry — fully headless */
  renderEntry?: (entry: AuditLogEntry, index: number) => React.ReactNode;
  /** Render prop for the empty state */
  renderEmpty?: () => React.ReactNode;
  /** Render prop for the loading state */
  renderLoading?: () => React.ReactNode;
  /** Render prop for the error state */
  renderError?: (error: string) => React.ReactNode;
  /** Class name applied to the root element */
  className?: string;
}

export interface AuditDiffViewerProps {
  entry: AuditLogEntry;
  /** Render prop for each diff line */
  renderLine?: (line: DiffLine, index: number) => React.ReactNode;
  /** Class name applied to the root element */
  className?: string;
  /** Whether to show unchanged fields */
  showUnchanged?: boolean;
}

export interface AuditEntryProps {
  entry: AuditLogEntry;
  /** Whether to show the diff inline */
  showDiff?: boolean;
  className?: string;
}
