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
 * Serialize a standalone v4 lightshow.
 * Use saveDifficulty for lighting embedded in a v3 difficulty.
 * Without a target version, the wrapper's version is used. A different
 * supported target converts the wrapper by default. Set `forceConvert` to
 * `false` to reject a mismatch. Successful conversion and sorting mutate the wrapper.
 * Converting a shared wrapper also converts its difficulty. By default the save rejects
 * unsupported custom events before conversion and rolls back failed conversion or sorting.
 *
 * @example
 * ```ts
 * import { saveLightshow, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 4,
 *    lightshow: { basicEvents: [{ time: 4, type: 0, value: 1 }] },
 * });
 * const json = saveLightshow(beatmap, 4);
 * ```
 *
 * @throws If the source or target version is invalid, conversion fails, or
 * enabled validation rejects the result.
 */
export function saveLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: ISaveOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   options?: ISaveOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveLightshow<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | ISaveOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: ISaveOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('saveLightshow'), 'Saving lightshow to JSON');
   return saveBeatmap('lightshow', data, ver, opt);
}
