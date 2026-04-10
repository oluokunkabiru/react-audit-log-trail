import * as react_jsx_runtime from 'react/jsx-runtime';

type AuditEvent = 'created' | 'updated' | 'deleted' | 'restored' | string;
interface AuditActor {
    type: string;
    id: string;
    /** Optional: resolved display name — your API can include this */
    name?: string;
    avatar?: string;
}
interface AuditLogEntry {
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
    created_at: string;
}
type DiffLineType = 'added' | 'removed' | 'unchanged';
interface DiffLine {
    field: string;
    type: DiffLineType;
    oldValue: unknown;
    newValue: unknown;
}
interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
}
interface PaginatedResponse<T> {
    data: T[];
    meta: PaginationMeta;
    links?: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
}
interface UseAuditTrailOptions {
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
interface UseAuditTrailReturn {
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
interface UseAuditDiffOptions {
    entry: AuditLogEntry | null;
}
interface UseAuditDiffReturn {
    lines: DiffLine[];
    hasChanges: boolean;
    addedCount: number;
    removedCount: number;
    changedFields: string[];
}
interface AuditTimelineProps {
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
interface AuditDiffViewerProps {
    entry: AuditLogEntry;
    /** Render prop for each diff line */
    renderLine?: (line: DiffLine, index: number) => React.ReactNode;
    /** Class name applied to the root element */
    className?: string;
    /** Whether to show unchanged fields */
    showUnchanged?: boolean;
}
interface AuditEntryProps {
    entry: AuditLogEntry;
    /** Whether to show the diff inline */
    showDiff?: boolean;
    className?: string;
}

declare function useAuditTrail(options: UseAuditTrailOptions): UseAuditTrailReturn;

declare function useAuditDiff({ entry }: UseAuditDiffOptions): UseAuditDiffReturn;

/**
 * Headless timeline component. Accepts render props for every slot so the
 * consuming app has full control over markup and styling.
 *
 * Usage with your own styles:
 *
 *   <AuditTimeline
 *     logs={logs}
 *     loading={loading}
 *     renderEntry={(entry) => <MyEntryCard entry={entry} />}
 *     renderLoading={() => <Spinner />}
 *     renderEmpty={() => <p>No audit logs found.</p>}
 *   />
 */
declare function AuditTimeline({ logs, loading, error, renderEntry, renderEmpty, renderLoading, renderError, className, }: AuditTimelineProps): react_jsx_runtime.JSX.Element;

/**
 * Headless diff viewer. Shows field-level before/after changes.
 * Provide renderLine for full control over markup.
 *
 * Usage:
 *   <AuditDiffViewer
 *     entry={entry}
 *     renderLine={(line) => (
 *       <div className={line.type === 'added' ? 'bg-green-50' : 'bg-red-50'}>
 *         <span>{line.field}</span>
 *         <span>{line.type === 'added' ? line.newValue : line.oldValue}</span>
 *       </div>
 *     )}
 *   />
 */
declare function AuditDiffViewer({ entry, renderLine, className, showUnchanged, }: AuditDiffViewerProps): react_jsx_runtime.JSX.Element;

/**
 * Computes a flat list of DiffLine objects from an audit log entry.
 * Each line represents one field that was added, removed, or changed.
 */
declare function formatDiff(entry: AuditLogEntry): DiffLine[];
/**
 * Expands changed fields into two lines (removed + added) for a GitHub-style diff view.
 * Unchanged lines are optionally included.
 */
declare function expandDiff(entry: AuditLogEntry, showUnchanged?: boolean): DiffLine[];

/**
 * Format an ISO date string into a human-readable relative time.
 * Falls back to absolute date for entries older than 7 days.
 */
declare function formatAuditDate(isoString: string): string;
/**
 * Returns a human-readable label for an audit event type.
 */
declare function formatAuditEvent(event: AuditEvent): string;
/**
 * Returns a colour intent string for an event — useful for styling badges.
 * Values: 'success' | 'warning' | 'danger' | 'info'
 */
declare function auditEventIntent(event: AuditEvent): 'success' | 'warning' | 'danger' | 'info';
/**
 * Extracts a readable label for an auditable model type.
 * Converts "App\\Models\\User" → "User"
 */
declare function formatModelType(auditableType: string): string;
/**
 * Formats a raw field value for display.
 * Handles null, booleans, objects, and long strings.
 */
declare function formatFieldValue(value: unknown): string;
/**
 * Builds the query string for the audit logs API request.
 */
declare function buildAuditQueryString(params: Record<string, unknown>): string;
/**
 * Returns initials from an actor name for avatar fallback rendering.
 */
declare function actorInitials(name: string): string;

export { type AuditActor, AuditDiffViewer, type AuditDiffViewerProps, type AuditEntryProps, type AuditEvent, type AuditLogEntry, AuditTimeline, type AuditTimelineProps, type DiffLine, type DiffLineType, type PaginatedResponse, type PaginationMeta, type UseAuditDiffOptions, type UseAuditDiffReturn, type UseAuditTrailOptions, type UseAuditTrailReturn, actorInitials, auditEventIntent, buildAuditQueryString, expandDiff, formatAuditDate, formatAuditEvent, formatDiff, formatFieldValue, formatModelType, useAuditDiff, useAuditTrail };
