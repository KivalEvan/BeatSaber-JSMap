// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../../logger.ts';
import type { ISaveOptions } from './types.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import { saveBeatmap, tag } from './_main.ts';

/**
 * Serialize normalized gameplay difficulty to a versioned JSON object.
 * Without a target version, the wrapper's version is used. A different
 * supported target converts the wrapper by default. Set `forceConvert` to
 * `false` to reject a mismatch. Successful conversion and sorting mutate the wrapper.
 * A rejected cross-version save rolls back built-in conversion and sorting
 * changes. Side effects of user callbacks and file writes are outside this check.
 *
 * @example
 * ```ts
 * import { saveDifficulty, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 4,
 *    difficulty: { colorNotes: [{ time: 4, posX: 1, color: 0, direction: 1 }] },
 * });
 * const json = saveDifficulty(beatmap, 4);
 * ```
 *
 * @throws If the source or target version is invalid, conversion fails, or
 * enabled validation rejects the result.
 */
export function saveDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: ISaveOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<
      'difficulty',
      TVersion
   >,
>(
   data: TWrapper,
   options?: ISaveOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | ISaveOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: ISaveOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('saveDifficulty'), 'Saving difficulty to JSON');
   return saveBeatmap('difficulty', data, ver, opt);
}
