import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

function jsonResponse(payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/ai-api/')) {
          return Promise.resolve(
            jsonResponse({
              status: 'UP',
              service: 'ai-runtime',
              version: '0.1.0',
              timestamp: '2026-12-18T00:00:00Z',
            }),
          );
        }
        if (url.endsWith('/api/v1/health')) {
          return Promise.resolve(
            jsonResponse({
              status: 'UP',
              service: 'business-api',
              version: '0.1.0-SNAPSHOT',
              timestamp: '2026-12-18T00:00:00Z',
            }),
          );
        }
        return Promise.reject(new Error(`Unexpected request: ${url}`));
      }),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders service health from both APIs', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('工程底座状态')).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByText('business-api')).toBeInTheDocument(),
    );
    expect(screen.getByText('ai-runtime')).toBeInTheDocument();
    expect(screen.getByText(/0\.1\.0-SNAPSHOT/)).toBeInTheDocument();
  });
});
