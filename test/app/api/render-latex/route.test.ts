import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { POST } from '@/app/api/render-latex/route';
import { checkRateLimit, getAuthenticatedUser } from '@/lib/auth';

vi.mock('@/lib/auth', () => ({
  getAuthenticatedUser: vi.fn(),
  checkRateLimit: vi.fn(),
}));

describe('/api/render-latex', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getAuthenticatedUser).mockResolvedValue('u1');
    vi.mocked(checkRateLimit).mockResolvedValue({ allowed: true, remaining: 59, resetIn: 60000 });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns 400 for invalid payload', async () => {
    const request = new NextRequest('http://localhost/api/render-latex', {
      method: 'POST',
      body: JSON.stringify({ latexSource: '' }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it('returns compiled pdf', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new Uint8Array([1, 2, 3]), {
      status: 200,
      headers: { 'content-type': 'application/pdf' },
    })));

    const request = new NextRequest('http://localhost/api/render-latex', {
      method: 'POST',
      body: JSON.stringify({ latexSource: '\\documentclass{article}\\begin{document}Hello\\end{document}' }),
    });

    const response = await POST(request);
    const buffer = await response.arrayBuffer();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(buffer.byteLength).toBeGreaterThan(0);
  });

  it('returns compile error on upstream failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad latex', {
      status: 400,
    })));

    const request = new NextRequest('http://localhost/api/render-latex', {
      method: 'POST',
      body: JSON.stringify({ latexSource: '\\badcommand' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(422);
    expect(data.code).toBe('LATEX_COMPILE_FAILED');
  });

  it('returns 429 when the user is rate limited', async () => {
    vi.mocked(checkRateLimit).mockResolvedValue({ allowed: false, remaining: 0, resetIn: 30000 });
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('http://localhost/api/render-latex', {
      method: 'POST',
      body: JSON.stringify({ latexSource: '\\documentclass{article}' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(429);
    expect(data.code).toBe('RATE_LIMITED');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('passes an abort signal upstream and returns 504 when it times out', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new DOMException('The operation timed out.', 'TimeoutError'));
    vi.stubGlobal('fetch', fetchMock);

    const request = new NextRequest('http://localhost/api/render-latex', {
      method: 'POST',
      body: JSON.stringify({ latexSource: '\\documentclass{article}' }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(fetchMock.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
    expect(response.status).toBe(504);
    expect(data.code).toBe('LATEX_RENDER_TIMEOUT');
  });
});
