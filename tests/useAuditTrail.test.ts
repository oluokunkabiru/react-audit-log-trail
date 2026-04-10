import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useAuditTrail } from '../src/hooks/useAuditTrail';

describe('useAuditTrail', () => {
  const defaultResponse = {
    data: [
      { id: '1', event: 'created', auditable_type: 'User', auditable_id: '1', created_at: new Date().toISOString() }
    ],
    meta: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 1
    }
  };

  it('fetches logs on mount', async () => {
    const mockFetcher = vi.fn().mockResolvedValue(defaultResponse);
    const { result } = renderHook(() => useAuditTrail({ endpoint: '/api/logs', fetcher: mockFetcher }));

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.logs).toHaveLength(1);
    expect(mockFetcher).toHaveBeenCalled();
  });

  it('handles errors', async () => {
    const mockFetcher = vi.fn().mockRejectedValue(new Error('API Error'));
    const { result } = renderHook(() => useAuditTrail({ endpoint: '/api/logs', fetcher: mockFetcher }));

    await waitFor(() => {
      expect(result.current.error).toBe('API Error');
    });
  });

  it('handles pagination', async () => {
    const multiPageResponse = {
      ...defaultResponse,
      meta: { ...defaultResponse.meta, last_page: 2 }
    };

    const mockFetcher = vi.fn().mockResolvedValue(multiPageResponse);
    
    // Stable options to avoid infinite loop
    const options = { 
      endpoint: '/api/logs',
      fetcher: mockFetcher 
    };

    const { result } = renderHook(() => useAuditTrail(options));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.hasNextPage).toBe(true);

    await act(async () => {
      result.current.nextPage();
    });

    await waitFor(() => {
      expect(result.current.page).toBe(2);
    });

    expect(mockFetcher).toHaveBeenCalledTimes(2);
  });
});
