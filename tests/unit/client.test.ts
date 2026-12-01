import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apiRequest, ApiError } from '@/api/client';

const originalFetch = globalThis.fetch;
test('HTTP client applies auth, JSON/multipart semantics and safe errors', async () => {
  const originalUrl = process.env.EXPO_PUBLIC_API_URL;
  const originalKey = process.env.EXPO_PUBLIC_API_KEY;
  process.env.EXPO_PUBLIC_API_URL = 'https://example.invalid';
  process.env.EXPO_PUBLIC_API_KEY = 'unit-test-key-not-a-real-secret';
  try {
    globalThis.fetch = async (input, init) => {
      assert.equal(String(input), 'https://example.invalid/api/medicines');
      const headers = new Headers(init?.headers);
      assert.equal(headers.get('x-api-key'), 'unit-test-key-not-a-real-secret');
      assert.equal(headers.get('Content-Type'), 'application/json');
      assert.equal(init?.body, JSON.stringify({ name: 'Vitamin C' }));
      return Response.json([], { status: 200 });
    };
    assert.deepEqual(await apiRequest('/api/medicines', { json: { name: 'Vitamin C' } }), []);
    const body = new FormData(); body.append('name', 'Vitamin C');
    globalThis.fetch = async (_input, init) => {
      assert.equal(new Headers(init?.headers).has('Content-Type'), false);
      assert.equal(init?.body, body);
      return Response.json({}, { status: 201 });
    };
    await apiRequest('/api/medicines', { method: 'POST', body, headers: { 'Content-Type': 'multipart/form-data' }, expectedStatus: 201 });
    for (const status of [400, 401, 404, 409, 500]) {
      globalThis.fetch = async () => Response.json({ error_code: 'BAD_REQUEST', message: 'stack trace private detail', request_id: 'req-1', timestamp: '2026-12-01T00:00:00Z' }, { status });
      await assert.rejects(apiRequest('/api/medicines'), (error: unknown) => error instanceof ApiError && error.status === status && error.error_code === 'BAD_REQUEST' && !error.message.includes('stack trace') && error.request_id === 'req-1');
    }
    globalThis.fetch = async () => { throw new Error('sensitive failure'); };
    await assert.rejects(apiRequest('/api/medicines'), (e: unknown) => e instanceof ApiError && e.error_code === 'NETWORK_ERROR' && !e.message.includes('sensitive'));
    globalThis.fetch = async () => new Response('not JSON', { status: 200 });
    await assert.rejects(apiRequest('/api/medicines'), (e: unknown) => e instanceof ApiError && e.error_code === 'INVALID_RESPONSE');
    process.env.EXPO_PUBLIC_API_KEY = '';
    await assert.rejects(apiRequest('/api/medicines'), (e: unknown) => e instanceof ApiError && e.error_code === 'CONFIGURATION_ERROR');
  } finally {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL; else process.env.EXPO_PUBLIC_API_URL = originalUrl;
    if (originalKey === undefined) delete process.env.EXPO_PUBLIC_API_KEY; else process.env.EXPO_PUBLIC_API_KEY = originalKey;
  }
});
