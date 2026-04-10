import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAuditDiff } from '../src/hooks/useAuditDiff';
import type { AuditLogEntry } from '../src/types';

describe('useAuditDiff', () => {
  const entry: AuditLogEntry = {
    id: '1',
    event: 'updated',
    auditable_type: 'User',
    auditable_id: '1',
    actor: null,
    actor_ip: null,
    tenant_id: null,
    before: { name: 'Alice', role: 'admin' },
    after: { name: 'Bob', role: 'admin' },
    url: null,
    metadata: null,
    created_at: new Date().toISOString(),
  };

  it('calculates changes correctly', () => {
    const { result } = renderHook(() => useAuditDiff({ entry }));

    expect(result.current.hasChanges).toBe(true);
    expect(result.current.changedFields).toContain('name');
    expect(result.current.changedFields).not.toContain('role');
    expect(result.current.addedCount).toBe(1); 
    expect(result.current.removedCount).toBe(1);
  });

  it('handles null entry', () => {
    const { result } = renderHook(() => useAuditDiff({ entry: null }));
    expect(result.current.lines).toHaveLength(0);
    expect(result.current.hasChanges).toBe(false);
  });
});
