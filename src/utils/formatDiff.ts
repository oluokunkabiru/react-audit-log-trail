import type { AuditLogEntry, DiffLine, DiffLineType } from '../types';

/**
 * Computes a flat list of DiffLine objects from an audit log entry.
 * Each line represents one field that was added, removed, or changed.
 */
export function formatDiff(entry: AuditLogEntry): DiffLine[] {
  const before = entry.before ?? {};
  const after  = entry.after  ?? {};

  const allFields = Array.from(
    new Set([...Object.keys(before), ...Object.keys(after)])
  );

  return allFields.map((field): DiffLine => {
    const oldValue = before[field];
    const newValue = after[field];

    let type: DiffLineType;

    if (!(field in before) && field in after) {
      type = 'added';
    } else if (field in before && !(field in after)) {
      type = 'removed';
    } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      type = 'removed'; // We'll emit two lines for changed fields
    } else {
      type = 'unchanged';
    }

    return { field, type, oldValue, newValue };
  });
}

/**
 * Expands changed fields into two lines (removed + added) for a GitHub-style diff view.
 * Unchanged lines are optionally included.
 */
export function expandDiff(entry: AuditLogEntry, showUnchanged = false): DiffLine[] {
  const before = entry.before ?? {};
  const after  = entry.after  ?? {};

  const allFields = Array.from(
    new Set([...Object.keys(before), ...Object.keys(after)])
  );

  const lines: DiffLine[] = [];

  for (const field of allFields) {
    const oldValue = before[field];
    const newValue = after[field];
    const inBefore = field in before;
    const inAfter  = field in after;

    if (!inBefore && inAfter) {
      // Pure addition
      lines.push({ field, type: 'added', oldValue: undefined, newValue });
    } else if (inBefore && !inAfter) {
      // Pure removal
      lines.push({ field, type: 'removed', oldValue, newValue: undefined });
    } else if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      // Changed — emit removed line then added line
      lines.push({ field, type: 'removed', oldValue, newValue });
      lines.push({ field, type: 'added',   oldValue, newValue });
    } else if (showUnchanged) {
      lines.push({ field, type: 'unchanged', oldValue, newValue });
    }
  }

  return lines;
}
