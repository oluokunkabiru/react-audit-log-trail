import type { AuditLogEntry, AuditEvent } from '../types';

/**
 * Format an ISO date string into a human-readable relative time.
 * Falls back to absolute date for entries older than 7 days.
 */
export function formatAuditDate(isoString: string): string {
  const date = new Date(isoString);
  const now  = new Date();
  const diffMs   = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHrs  = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);

  if (diffSecs < 60)  return 'just now';
  if (diffMins < 60)  return `${diffMins}m ago`;
  if (diffHrs  < 24)  return `${diffHrs}h ago`;
  if (diffDays < 7)   return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

/**
 * Returns a human-readable label for an audit event type.
 */
export function formatAuditEvent(event: AuditEvent): string {
  const labels: Record<string, string> = {
    created:  'Created',
    updated:  'Updated',
    deleted:  'Deleted',
    restored: 'Restored',
  };
  return labels[event] ?? event.charAt(0).toUpperCase() + event.slice(1);
}

/**
 * Returns a colour intent string for an event — useful for styling badges.
 * Values: 'success' | 'warning' | 'danger' | 'info'
 */
export function auditEventIntent(event: AuditEvent): 'success' | 'warning' | 'danger' | 'info' {
  switch (event) {
    case 'created':  return 'success';
    case 'updated':  return 'warning';
    case 'deleted':  return 'danger';
    case 'restored': return 'info';
    default:         return 'info';
  }
}

/**
 * Extracts a readable label for an auditable model type.
 * Converts "App\\Models\\User" → "User"
 */
export function formatModelType(auditableType: string): string {
  const parts = auditableType.replace(/\\\\/g, '\\').split('\\');
  return parts[parts.length - 1] ?? auditableType;
}

/**
 * Formats a raw field value for display.
 * Handles null, booleans, objects, and long strings.
 */
export function formatFieldValue(value: unknown): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'boolean')            return value ? 'true' : 'false';
  if (typeof value === 'object')             return JSON.stringify(value, null, 2);
  const str = String(value);
  return str.length > 120 ? str.slice(0, 120) + '…' : str;
}

/**
 * Builds the query string for the audit logs API request.
 */
export function buildAuditQueryString(params: Record<string, unknown>): string {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }

  const qs = query.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Returns initials from an actor name for avatar fallback rendering.
 */
export function actorInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? '')
    .join('');
}
