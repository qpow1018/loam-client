import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getCharacterCombatPowers } from './index';
import type { TResLostarkCombatPower } from './type';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/api/supabaseFunctionClient', () => ({ default: { post } }));
vi.mock('@/lib/supabase/client', () => ({ createClient: vi.fn() }));

beforeEach(() => {
  post.mockReset();
});

function createResponse(characterName: string): TResLostarkCombatPower {
  return { ok: true, status: 200, data: { characterName, combatPower: '8,000' } };
}

describe('combat power batch requests', () => {
  it('limits concurrency to four and returns only after every request finishes', async () => {
    const resolveRequests: Array<() => void> = [];
    post.mockImplementation(
      (_path: string, body: { characterName: string }) =>
        new Promise<TResLostarkCombatPower>((resolve) => {
          resolveRequests.push(() => resolve(createResponse(body.characterName)));
        }),
    );
    const onComplete = vi.fn();
    const pending = getCharacterCombatPowers(['a', 'b', 'c', 'd', 'e']).then((results) => {
      onComplete();
      return results;
    });

    expect(post).toHaveBeenCalledTimes(4);
    expect(onComplete).not.toHaveBeenCalled();
    resolveRequests.slice(0, 4).forEach((resolve) => resolve());
    await vi.waitFor(() => expect(post).toHaveBeenCalledTimes(5));
    expect(onComplete).not.toHaveBeenCalled();
    resolveRequests[4]();
    expect((await pending).map((result) => result.characterName)).toEqual([
      'a',
      'b',
      'c',
      'd',
      'e',
    ]);
    expect(post).toHaveBeenCalledWith('/lostark-character-details', {
      characterName: 'a',
      profileOnly: true,
    });
  });

  it('keeps successful characters when one request fails', async () => {
    post.mockImplementation(async (_path: string, body: { characterName: string }) => {
      if (body.characterName === 'failed') throw new Error('upstream failure');
      return createResponse(body.characterName);
    });
    expect(await getCharacterCombatPowers(['a', 'failed', 'b'])).toEqual([
      { characterName: 'a', isSuccess: true, combatPower: '8,000' },
      { characterName: 'failed', isSuccess: false, combatPower: null },
      { characterName: 'b', isSuccess: true, combatPower: '8,000' },
    ]);
  });
});
