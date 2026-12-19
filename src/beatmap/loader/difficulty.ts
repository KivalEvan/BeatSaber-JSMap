// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../../logger.ts';
import type { ILoadOptions } from './types.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import { loadBeatmap, tag } from './_main.ts';

/**
 * Load gameplay difficulty JSON into a normalized wrapper.
 * Without a target version, the loader uses the detected source version.
 * If the version is absent, it uses the format’s fallback version.
 * A different supported target converts the wrapper by default. Set
 * `forceConvert` to `false` to reject a mismatch.
 *
 * @example
 * ```ts
 * import { loadDifficulty, saveDifficulty } from '@kvl/bsmap';
 *
 * const beatmap = loadDifficulty({
 *    version: '4.1.0',
 *    colorNotes: [{ b: 4, i: 0 }],
 *    colorNotesData: [{ x: 1, y: 0, c: 0, d: 1 }],
 * });
 * const json = saveDifficulty(beatmap, 4);
 * ```
 *
 * @throws {TypeError} If the input or a hook result is not a JSON object, or a version field is
 * not a string.
 * @throws {Error} If a version is invalid or unsupported, a data index cannot be resolved, or
 * validation or conversion fails.
 * @throws {RangeError} If v2 conversion would expand invalid AnimateTrack repeats or produce
 * nonfinite beats.
 */
export function loadDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null,
   options?: ILoadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * @throws If the input, version or a hook result is invalid, or validation, deserialization or
 * conversion fails.
 */
export function loadDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   json: TSerial,
   options?: ILoadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper;
export function loadDifficulty<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null | ILoadOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: ILoadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('loadDifficulty'), 'Loading difficulty from JSON');
   return loadBeatmap('difficulty', json, ver, opt);
}
