import { createClient } from '@/lib/supabase/client';
import supabaseFunctionClient from '@/api/supabaseFunctionClient';

import type {
  TResLostarkMyCharacterRow,
  TResLostarkMyCharacter,
  TReqCreateLostarkMyCharacterRow,
  TReqCreateLostarkMyCharacter,
  TResLostarkSiblingCharacters,
  TResLostarkCharacterDetails,
  TResLostarkCombatPower,
  TResLostarkCombatPowerResult,
  TReqUpsertLostarkMainCharacterRow,
  TResLostarkMainCharacterRow,
  TResLostarkMainCharacter,
  TResLostarkCharacterSummary,
  TLostarkManualMetrics,
} from './type';

const LOSTARK_MY_CHARACTERS_TABLE = 'lostark_my_characters';
const LOSTARK_MAIN_CHARACTERS_TABLE = 'lostark_main_characters';
const COMBAT_POWER_CONCURRENCY = 4;

function normalizeManualMetrics(
  manualMetrics: Partial<TLostarkManualMetrics> | null | undefined = {},
): TLostarkManualMetrics {
  return {
    lopecScore: typeof manualMetrics?.lopecScore === 'number' ? manualMetrics.lopecScore : null,
    braceletScore:
      typeof manualMetrics?.braceletScore === 'number' ? manualMetrics.braceletScore : null,
    gemConversionLevel:
      typeof manualMetrics?.gemConversionLevel === 'number'
        ? manualMetrics.gemConversionLevel
        : null,
  };
}

function normalizeCharacterSummary(
  summary: TResLostarkCharacterSummary,
): TResLostarkCharacterSummary {
  return {
    ...summary,
    profiles: {
      ...summary.profiles,
      stats: summary.profiles.stats ?? [],
      skillPoints: summary.profiles.skillPoints ?? {
        using: null,
        total: null,
      },
    },
    equipment: {
      ...summary.equipment,
      gears: summary.equipment.gears.map((gear) => ({
        ...gear,
        title: gear.title ?? null,
        tier: gear.tier ?? null,
        basicEffects: gear.basicEffects ?? [],
        additionalEffects: gear.additionalEffects ?? [],
        arkPassiveEffects: gear.arkPassiveEffects ?? [],
      })),
      accessories: summary.equipment.accessories.map((accessory) => ({
        ...accessory,
        title: accessory.title ?? null,
        tier: accessory.tier ?? null,
        basicEffects: accessory.basicEffects ?? [],
        additionalEffects: accessory.additionalEffects ?? [],
        polishEffects: accessory.polishEffects ?? [],
        arkPassiveEffects: accessory.arkPassiveEffects ?? [],
      })),
      bracelet: summary.equipment.bracelet
        ? {
            ...summary.equipment.bracelet,
            title: summary.equipment.bracelet.title ?? null,
            tier: summary.equipment.bracelet.tier ?? null,
            basicEffects: summary.equipment.bracelet.basicEffects ?? [],
            additionalEffects: summary.equipment.bracelet.additionalEffects ?? [],
            braceletEffects: summary.equipment.bracelet.braceletEffects ?? [],
          }
        : null,
      abilityStone: summary.equipment.abilityStone
        ? {
            ...summary.equipment.abilityStone,
            title: summary.equipment.abilityStone.title ?? null,
            tier: summary.equipment.abilityStone.tier ?? null,
            basicEffects: summary.equipment.abilityStone.basicEffects ?? [],
            additionalEffects: summary.equipment.abilityStone.additionalEffects ?? [],
            abilityStoneBonusEffects: summary.equipment.abilityStone.abilityStoneBonusEffects ?? [],
            abilityStoneEngravings: summary.equipment.abilityStone.abilityStoneEngravings ?? [],
          }
        : null,
      orb: summary.equipment.orb
        ? {
            ...summary.equipment.orb,
            title: summary.equipment.orb.title ?? null,
            tier: summary.equipment.orb.tier ?? null,
            paradisePowerText: summary.equipment.orb.paradisePowerText ?? null,
            specialEffects: summary.equipment.orb.specialEffects ?? [],
          }
        : null,
    },
    arkPassive: {
      ...summary.arkPassive,
      nodes: summary.arkPassive.nodes ?? [],
    },
    arkGrid: {
      ...summary.arkGrid,
      cores: summary.arkGrid.cores.map((core) => ({
        ...core,
        gems: core.gems ?? [],
      })),
    },
    avatars: summary.avatars ?? [],
    cards: summary.cards ?? {
      cards: [],
      effects: [],
    },
    combatSkills: summary.combatSkills ?? [],
  };
}

async function getCurrentUserId(): Promise<string> {
  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || user === null) {
    throw new Error('Login is required.');
  }

  return user.id;
}

function toMainCharacter(row: TResLostarkMainCharacterRow): TResLostarkMainCharacter {
  return {
    id: row.id,
    characterName: row.character_name,
    characterClass: row.character_class,
    itemLevel: row.item_level,
    sortOrder: row.sort_order,
    summary: normalizeCharacterSummary(row.summary),
    rawPayload: row.raw_payload,
    manualMetrics: normalizeManualMetrics(row.manual_metrics),
  };
}

// 로그인한 사용자의 저장된 내 캐릭터 목록을 조회한다.
export async function getMyCharacters(): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(LOSTARK_MY_CHARACTERS_TABLE)
    .select('id, user_id, nickname, class_name, item_level, is_main, sort_order')
    .eq('user_id', userId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as TResLostarkMyCharacterRow[]).map((row) => ({
    id: row.id,
    nickname: row.nickname,
    className: row.class_name,
    itemLevel: row.item_level,
    isMain: row.is_main,
  }));
}

// 로그인한 사용자의 메인 캐릭터 목록을 조회한다.
export async function getMainCharacters(): Promise<TResLostarkMainCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(LOSTARK_MAIN_CHARACTERS_TABLE)
    .select(
      'id, user_id, character_name, character_class, item_level, sort_order, summary, raw_payload, manual_metrics, created_at, updated_at',
    )
    .eq('user_id', userId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return ((data ?? []) as TResLostarkMainCharacterRow[]).map(toMainCharacter);
}

// 로그인한 사용자의 메인 캐릭터 상세를 조회한다.
export async function getMainCharacterDetail(
  characterId: string,
): Promise<TResLostarkMainCharacter | null> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from(LOSTARK_MAIN_CHARACTERS_TABLE)
    .select(
      'id, user_id, character_name, character_class, item_level, sort_order, summary, raw_payload, manual_metrics, created_at, updated_at',
    )
    .eq('id', characterId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? toMainCharacter(data as TResLostarkMainCharacterRow) : null;
}

// 메인 캐릭터의 현재 상세 정보를 저장한다.
export async function saveMainCharacter(
  character: TResLostarkMainCharacter,
): Promise<TResLostarkMainCharacter> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const row: TReqUpsertLostarkMainCharacterRow & {
    manual_metrics: TLostarkManualMetrics;
  } = {
    user_id: userId,
    character_name: character.characterName,
    character_class: character.characterClass,
    item_level: character.itemLevel,
    sort_order: character.sortOrder,
    summary: normalizeCharacterSummary(character.summary),
    raw_payload: character.rawPayload,
    manual_metrics: normalizeManualMetrics(character.manualMetrics),
  };

  const { data, error } = await supabase
    .from(LOSTARK_MAIN_CHARACTERS_TABLE)
    .update(row)
    .eq('id', character.id)
    .eq('user_id', userId)
    .select(
      'id, user_id, character_name, character_class, item_level, sort_order, summary, raw_payload, manual_metrics, created_at, updated_at',
    )
    .single();

  if (error) {
    throw error;
  }

  return toMainCharacter(data as TResLostarkMainCharacterRow);
}

// 메인 캐릭터 목록의 표시 순서를 저장한다.
export async function reorderMainCharacters(
  characters: TResLostarkMainCharacter[],
): Promise<TResLostarkMainCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const rows: TReqUpsertLostarkMainCharacterRow[] = characters.map((character, index) => ({
    user_id: userId,
    character_name: character.characterName,
    character_class: character.characterClass,
    item_level: character.itemLevel,
    sort_order: index,
    summary: normalizeCharacterSummary(character.summary),
    raw_payload: character.rawPayload,
  }));

  const { error } = await supabase.from(LOSTARK_MAIN_CHARACTERS_TABLE).upsert(rows, {
    onConflict: 'user_id,character_name',
  });

  if (error) {
    throw error;
  }

  return getMainCharacters();
}

// 선택한 원정대 캐릭터들을 내 캐릭터 목록에 추가한다.
export async function addMyCharacters(
  characters: TReqCreateLostarkMyCharacter[],
  startSortOrder: number,
): Promise<TResLostarkMyCharacter[]> {
  if (characters.length === 0) {
    return getMyCharacters();
  }

  const supabase = createClient();
  const userId = await getCurrentUserId();
  const rows: TReqCreateLostarkMyCharacterRow[] = characters.map((character, index) => ({
    user_id: userId,
    nickname: character.nickname,
    class_name: character.className,
    item_level: character.itemLevel,
    is_main: false,
    sort_order: startSortOrder + index,
  }));

  const { error } = await supabase.from(LOSTARK_MY_CHARACTERS_TABLE).insert(rows);

  if (error) {
    throw error;
  }

  return getMyCharacters();
}

// 내 캐릭터 목록의 캐릭터 정보를 일괄 갱신한다.
export async function updateMyCharacters(
  characters: TResLostarkMyCharacter[],
): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const rows: TReqCreateLostarkMyCharacterRow[] = characters.map((character, index) => ({
    id: character.id,
    user_id: userId,
    nickname: character.nickname,
    class_name: character.className,
    item_level: character.itemLevel,
    is_main: character.isMain === true,
    sort_order: index,
  }));

  const { error } = await supabase.from(LOSTARK_MY_CHARACTERS_TABLE).upsert(rows, {
    onConflict: 'id',
  });

  if (error) {
    throw error;
  }

  return getMyCharacters();
}

// 내 캐릭터 목록의 표시 순서를 저장한다.
export async function reorderMyCharacters(
  characters: TResLostarkMyCharacter[],
): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const rows: TReqCreateLostarkMyCharacterRow[] = characters.map((character, index) => ({
    id: character.id,
    user_id: userId,
    nickname: character.nickname,
    class_name: character.className,
    item_level: character.itemLevel,
    is_main: character.isMain === true,
    sort_order: index,
  }));

  const { error } = await supabase.from(LOSTARK_MY_CHARACTERS_TABLE).upsert(rows, {
    onConflict: 'id',
  });

  if (error) {
    throw error;
  }

  return getMyCharacters();
}

async function updateMyCharacterMainStatus(
  id: string,
  isMain: boolean,
): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  const { error } = await supabase
    .from(LOSTARK_MY_CHARACTERS_TABLE)
    .update({ is_main: isMain })
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw error;
  }

  return getMyCharacters();
}

// 캐릭터를 메인 캐릭터 목록에 등록하고 상세 정보를 저장한다.
export async function registerMainCharacter(
  character: TResLostarkMyCharacter,
): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const response = await getCharacterDetails(character.nickname);
  const details = response.data;
  const mainCharacters = await getMainCharacters();

  const row: TReqUpsertLostarkMainCharacterRow = {
    user_id: userId,
    character_name: details.characterName || character.nickname,
    character_class: details.characterClass || character.className,
    item_level: details.itemLevel || character.itemLevel,
    sort_order: mainCharacters.length,
    summary: normalizeCharacterSummary(details.summary),
    raw_payload: details.rawPayload ?? null,
  };

  const { error } = await supabase.from(LOSTARK_MAIN_CHARACTERS_TABLE).upsert(row, {
    onConflict: 'user_id,character_name',
  });

  if (error) {
    throw error;
  }

  return updateMyCharacterMainStatus(character.id, true);
}

// 캐릭터를 메인 캐릭터 목록에서 해제한다.
export async function unregisterMainCharacter(
  character: TResLostarkMyCharacter,
): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();

  const { error } = await supabase
    .from(LOSTARK_MAIN_CHARACTERS_TABLE)
    .delete()
    .eq('user_id', userId)
    .eq('character_name', character.nickname);

  if (error) {
    throw error;
  }

  return updateMyCharacterMainStatus(character.id, false);
}

// 캐릭터의 메인 여부를 토글한다.
export async function toggleMainCharacter(
  character: TResLostarkMyCharacter,
): Promise<TResLostarkMyCharacter[]> {
  if (character.isMain === true) {
    return unregisterMainCharacter(character);
  }

  return registerMainCharacter(character);
}

// 내 캐릭터 목록에서 캐릭터 하나를 삭제한다.
export async function deleteMyCharacter(id: string): Promise<TResLostarkMyCharacter[]> {
  const supabase = createClient();
  const userId = await getCurrentUserId();
  const { error } = await supabase
    .from(LOSTARK_MY_CHARACTERS_TABLE)
    .delete()
    .eq('id', id)
    .eq('user_id', userId);

  if (error) {
    throw error;
  }

  return getMyCharacters();
}

// 대표 캐릭터명으로 같은 원정대 캐릭터 목록을 조회한다.
export async function getSiblingCharacters(characterName: string) {
  return supabaseFunctionClient.post<TResLostarkSiblingCharacters>('/lostark-sibling-characters', {
    characterName,
  });
}

// Lost Ark API에서 캐릭터 상세 정보를 조회한다.
export async function getCharacterDetails(characterName: string) {
  const response = await supabaseFunctionClient.post<TResLostarkCharacterDetails>(
    '/lostark-character-details',
    {
      characterName,
    },
  );

  return {
    ...response,
    data: {
      ...response.data,
      summary: normalizeCharacterSummary(response.data.summary),
    },
  };
}

// 전투력에 필요한 프로필만 최대 4명씩 조회하고, 모든 결과가 모인 뒤 반환한다.
export async function getCharacterCombatPowers(
  characterNames: string[],
): Promise<TResLostarkCombatPowerResult[]> {
  const results: TResLostarkCombatPowerResult[] = [];
  for (let index = 0; index < characterNames.length; index += COMBAT_POWER_CONCURRENCY) {
    const batch = characterNames.slice(index, index + COMBAT_POWER_CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async (characterName): Promise<TResLostarkCombatPowerResult> => {
        try {
          const response = await supabaseFunctionClient.post<TResLostarkCombatPower>(
            '/lostark-character-details',
            { characterName, profileOnly: true },
          );
          return {
            characterName,
            isSuccess: response.ok,
            combatPower: response.data.combatPower,
          };
        } catch {
          return { characterName, isSuccess: false, combatPower: null };
        }
      }),
    );
    results.push(...batchResults);
  }
  return results;
}
