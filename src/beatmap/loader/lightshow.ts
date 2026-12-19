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
 * Load lightshow JSON into a normalized wrapper.
 * If the version is absent, the loader assumes v4. Schema validation still requires the
 * version field. Use loadDifficulty for lighting embedded in a v3 difficulty.
 *
 * @example
 * ```ts
 * import { loadLightshow } from '@kvl/bsmap';
 *
 * const lightshow = loadLightshow({
 *    version: '4.0.0',
 *    basicEvents: [{ b: 4, i: 0 }],
 *    basicEventsData: [{ t: 0, i: 1, f: 1 }],
 * }, 4);
 * ```
 *
 * @throws {TypeError} If the input or a hook result is not a JSON object, or a version field is
 * not a string.
 * @throws {Error} If the version is invalid or unsupported, a data index cannot be resolved, or
 * enabled validation rejects the lightshow.
 */
export function loadLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null,
   options?: ILoadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * @throws If the input, version or a hook result is invalid, or validation, deserialization or
 * conversion fails.
 */
export function loadLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   json: TSerial,
   options?: ILoadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper;
export function loadLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null | ILoadOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: ILoadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('loadLightshow'), 'Loading lightshow from JSON');
   return loadBeatmap('lightshow', json, ver, opt);
}
