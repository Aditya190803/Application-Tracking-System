import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { apiError } from '@/lib/api-response';
import { checkRateLimit, getAuthenticatedUser } from '@/lib/auth';
import {
  buildLatexCompileUrl,
  compileLatexViaUpload,
  getLatexRenderTimeoutMs,
  shouldUseLatexUploadMode,
} from '@/lib/latex-render';

const renderRequestSchema = z.object({
  latexSource: z.string().trim().min(1).max(120000),
});

export async function POST(request: NextRequest) {
  const requestId = request.headers.get('x-request-id') ?? randomUUID();

  try {
    const userId = await getAuthenticatedUser();
    if (!userId) {
      return apiError(requestId, 401, 'AUTH_REQUIRED', 'Authentication required');
    }

    // The live preview re-renders on a debounce while the user types, so this
    // limit is generous; it exists to stop scripted abuse of the upstream service.
    const rateLimit = await checkRateLimit(`render-latex-${userId}`, { windowMs: 60000, maxRequests: 60 });
    if (!rateLimit.allowed) {
      return apiError(
        requestId,
        429,
        'RATE_LIMITED',
        `Rate limit exceeded. Try again in ${Math.ceil(rateLimit.resetIn / 1000)} seconds.`,
      );
    }

    const parse = renderRequestSchema.safeParse(await request.json());
    if (!parse.success) {
      return apiError(requestId, 400, 'VALIDATION_ERROR', 'Invalid request payload', parse.error.flatten());
    }

    const latexSource = parse.data.latexSource;
    const signal = AbortSignal.timeout(getLatexRenderTimeoutMs());
    const upstream = shouldUseLatexUploadMode(latexSource)
      ? await compileLatexViaUpload(latexSource, signal)
      : await fetch(buildLatexCompileUrl(latexSource), {
        method: 'GET',
        headers: { Accept: 'application/pdf' },
        cache: 'no-store',
        signal,
      });

    const payload = await upstream.arrayBuffer();

    if (!upstream.ok) {
      const text = Buffer.from(payload).toString('utf-8').slice(0, 1200);
      return apiError(requestId, 422, 'LATEX_COMPILE_FAILED', 'LaTeX compilation failed', { log: text || 'Compilation error' });
    }

    return new NextResponse(payload, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'no-store',
        'x-request-id': requestId,
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'RATE_LIMIT_BACKEND_UNCONFIGURED') {
      return apiError(requestId, 503, 'RATE_LIMIT_BACKEND_UNCONFIGURED', 'Rate limiting backend is not configured.');
    }
    // fetch rejects with a DOMException on timeout, which is not always an Error subclass.
    const errorName = typeof error === 'object' && error !== null && 'name' in error ? String(error.name) : '';
    if (errorName === 'TimeoutError' || errorName === 'AbortError') {
      return apiError(requestId, 504, 'LATEX_RENDER_TIMEOUT', 'LaTeX rendering timed out. Please try again.');
    }
    console.error('Latex render error', { requestId, error });
    return apiError(requestId, 500, 'LATEX_RENDER_FAILED', 'Failed to render LaTeX');
  }
}
