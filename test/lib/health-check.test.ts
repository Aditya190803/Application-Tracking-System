import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQuery } = vi.hoisted(() => ({ mockQuery: vi.fn() }));

vi.mock('@/lib/convex-server', () => ({ getClient: () => ({ query: mockQuery }) }));
vi.mock('@/stack/server', () => ({ stackServerApp: { getUser: vi.fn().mockResolvedValue(null) } }));

import { runDependencyHealthChecks } from '@/lib/health-check';

describe('runDependencyHealthChecks', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('GOOGLE_API_KEY', '');
    vi.stubEnv('NEXT_PUBLIC_CONVEX_URL', 'https://test-project.convex.cloud');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('reports a missing deploy key without querying Convex', async () => {
    vi.stubEnv('CONVEX_DEPLOY_KEY', '');

    const { convex } = await runDependencyHealthChecks();

    expect(convex).toEqual({ status: 'degraded', details: 'CONVEX_DEPLOY_KEY is not set' });
    expect(mockQuery).not.toHaveBeenCalled();
  });

  it('is ok when the key works', async () => {
    vi.stubEnv('CONVEX_DEPLOY_KEY', 'test-key');
    mockQuery.mockResolvedValue({ totalScans: 0 });

    const { convex } = await runDependencyHealthChecks();

    expect(convex.status).toBe('ok');
  });

  it('is degraded when Convex rejects the key', async () => {
    vi.stubEnv('CONVEX_DEPLOY_KEY', 'bad-key');
    mockQuery.mockRejectedValue(new Error('BadDeployKey'));

    const { convex } = await runDependencyHealthChecks();

    expect(convex.status).toBe('degraded');
  });
});
