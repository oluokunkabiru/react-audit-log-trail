import { useMemo } from 'react';
import type { UseAuditDiffOptions, UseAuditDiffReturn, DiffLine } from '../types';
import { formatDiff } from '../utils/formatDiff';

export function useAuditDiff({ entry }: UseAuditDiffOptions): UseAuditDiffReturn {
  const lines = useMemo<DiffLine[]>(() => {
    if (!entry) return [];
    return formatDiff(entry);
  }, [entry]);

  const hasChanges = lines.some(l => l.type !== 'unchanged');

  const addedCount   = lines.filter(l => l.type === 'added').length;
  const removedCount = lines.filter(l => l.type === 'removed').length;

  const changedFields = Array.from(
    new Set(
      lines
        .filter(l => l.type !== 'unchanged')
        .map(l => l.field)
    )
  );

  return { lines, hasChanges, addedCount, removedCount, changedFields };
}
