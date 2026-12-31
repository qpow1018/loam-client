import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Execute the Edge handler with mocked Auth, environment and external requests.
const source = readFileSync(
  resolve('supabase/functions/lostark-character-details/index.ts'),
  'utf8',
).replace("import { createClient } from 'npm:@supabase/supabase-js@2';", '');
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText;
const fetchMock = vi.fn();
const getUser = vi.fn();
let handler: (request: Request) => Promise<Response>;
let environment: Record<string, string>;

beforeEach(() => {
  environment = {
    SUPABASE_URL: 'https://supabase.example.test',
    SB_PUBLISHABLE_KEY: 'test-publishable-key',
    AUTH_ALLOWED_EMAILS: 'allowed@example.test',
    LOSTARK_API_KEY: 'test-lostark-key',
  };
  getUser
    .mockReset()
    .mockResolvedValue({ data: { user: { email: 'allowed@example.test' } }, error: null });
  fetchMock
    .mockReset()
    .mockImplementation(async (url: string) =>
      Response.json(
        url.endsWith('/profiles')
          ? { CharacterName: '캐릭터', CombatPower: '8,000', Stats: [] }
          : [],
      ),
    );
  runInNewContext(compiled, {
    Deno: {
      env: { get: (key: string) => environment[key] },
      serve: (next: typeof handler) => {
        handler = next;
      },
    },
    createClient: () => ({ auth: { getUser } }),
    fetch: fetchMock,
    Response,
  });
});

async function request(body: unknown, token: string | null = 'test-token') {
  const response = await handler(
    new Request('https://edge.example.test', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    }),
  );
  expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
  return response;
}

describe('character details Edge Function', () => {
  it('fetches just one profile and returns compact combat power data', async () => {
    const response = await request({ characterName: '캐릭터', profileOnly: true });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      status: 200,
      data: { characterName: '캐릭터', combatPower: '8,000' },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/profiles$/);
  });

  it('preserves the existing full detail response for existing callers', async () => {
    const response = await request({ characterName: '캐릭터' });
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(7);
    const body = await response.json();
    expect(body.data.summary.profiles.combatPower).toBe('8,000');
    expect(Object.keys(body.data.rawPayload)).toHaveLength(7);
  });

  it('handles CORS preflight without authentication', async () => {
    const response = await handler(new Request('https://edge.example.test', { method: 'OPTIONS' }));
    expect(response.status).toBe(200);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects unsupported methods', async () => {
    const response = await handler(new Request('https://edge.example.test'));
    expect(response.status).toBe(405);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects missing or invalid authentication', async () => {
    expect((await request({ characterName: '캐릭터', profileOnly: true }, null)).status).toBe(401);
    getUser.mockResolvedValue({ data: { user: null }, error: new Error('invalid') });
    expect((await request({ characterName: '캐릭터', profileOnly: true })).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects accounts outside the allowlist', async () => {
    getUser.mockResolvedValue({ data: { user: { email: 'denied@example.test' } }, error: null });
    expect((await request({ characterName: '캐릭터', profileOnly: true })).status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([null, {}, { characterName: 123 }, { characterName: '캐릭터', profileOnly: 'yes' }])(
    'rejects invalid body %s',
    async (body) => {
      expect((await request(body)).status).toBe(400);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('returns a controlled error for malformed JSON', async () => {
    const response = await handler(
      new Request('https://edge.example.test', {
        method: 'POST',
        headers: { Authorization: 'Bearer test-token' },
        body: '{',
      }),
    );
    expect(response.status).toBe(400);
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('*');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns an upstream failure without exposing secrets', async () => {
    fetchMock.mockResolvedValue(new Response('unavailable', { status: 503 }));
    const response = await request({ characterName: '캐릭터', profileOnly: true });
    expect(response.status).toBe(502);
    expect(await response.text()).not.toContain(environment.LOSTARK_API_KEY);
  });

  it('fails closed when required server configuration is missing', async () => {
    delete environment.AUTH_ALLOWED_EMAILS;
    expect((await request({ characterName: '캐릭터', profileOnly: true })).status).toBe(500);
    environment.AUTH_ALLOWED_EMAILS = 'allowed@example.test';
    delete environment.LOSTARK_API_KEY;
    expect((await request({ characterName: '캐릭터', profileOnly: true })).status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
