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
 * Without a target version, the loader uses the detected source version.
 * If the version is absent, it uses the format’s fallback version.
 * A different supported target converts the wrapper by default. Set
 * `forceConvert` to `false` to reject a mismatch.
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
 * @throws If the input or version is invalid, conversion fails, or enabled
 * schema validation rejects the JSON.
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
