import { beforeEach, expect, it, vi } from 'vitest';
import { redirect } from 'next/navigation';

import { login } from './actions';

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn() }));
vi.mock('@/lib/auth/allowlist', () => ({ isAllowedAuthEmail: () => true }));
vi.mock('@/lib/supabase/server', () => ({
  createClient: () => ({
    auth: {
      signInWithPassword: async () => ({
        data: { user: { email: 'test@example.test' } },
        error: null,
      }),
    },
  }),
}));

beforeEach(() => vi.clearAllMocks());

it.each([
  [null, '/lostark/loado'],
  ['/settings?tab=backup', '/settings?tab=backup'],
])('redirects after successful login with next=%s', async (next, expected) => {
  const formData = new FormData();
  formData.set('email', 'test@example.test');
  formData.set('password', 'test-password');
  if (next !== null) formData.set('next', next);

  await login({}, formData);

  expect(redirect).toHaveBeenCalledTimes(1);
  expect(redirect).toHaveBeenCalledWith(expected);
});
