import React from 'react';
import type { AuditTimelineProps, AuditLogEntry } from '../types';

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
export function AuditTimeline({
  logs,
  loading = false,
  error = null,
  renderEntry,
  renderEmpty,
  renderLoading,
  renderError,
  className,
}: AuditTimelineProps) {
  if (loading && logs.length === 0) {
    return (
      <div className={className} data-audit-timeline>
        {renderLoading ? renderLoading() : <DefaultLoading />}
      </div>
    );
  }

  if (error) {
    return (
      <div className={className} data-audit-timeline>
        {renderError ? renderError(error) : <DefaultError message={error} />}
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className={className} data-audit-timeline>
        {renderEmpty ? renderEmpty() : <DefaultEmpty />}
      </div>
    );
  }

  return (
    <div className={className} data-audit-timeline>
      {logs.map((entry, index) =>
        renderEntry ? (
          <React.Fragment key={entry.id}>
            {renderEntry(entry, index)}
          </React.Fragment>
        ) : (
          <DefaultEntry key={entry.id} entry={entry} />
        )
      )}
    </div>
  );
}

// ─── Minimal unstyled defaults ────────────────────────────────────────────────
// These exist so the component is usable out of the box for prototyping.
// Replace them entirely via render props in production.

function DefaultEntry({ entry }: { entry: AuditLogEntry }) {
  return (
    <div data-audit-entry style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
      <span data-audit-event style={{ fontWeight: 600, marginRight: 8 }}>
        {entry.event}
      </span>
      <span data-audit-model>
        {entry.auditable_type} #{entry.auditable_id}
      </span>
      <span data-audit-time style={{ marginLeft: 8, color: '#888', fontSize: 12 }}>
        {new Date(entry.created_at).toLocaleString()}
      </span>
    </div>
  );
}

function DefaultLoading() {
  return <div data-audit-loading>Loading audit logs…</div>;
}

function DefaultEmpty() {
  return <div data-audit-empty>No audit logs found.</div>;
}

function DefaultError({ message }: { message: string }) {
  return <div data-audit-error style={{ color: 'red' }}>Error: {message}</div>;
}
