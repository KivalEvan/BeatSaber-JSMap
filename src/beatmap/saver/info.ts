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
 * Serialize normalized Info data to a versioned JSON object.
 * Without a target version, the wrapper's version is used. A different
 * supported target converts the wrapper by default. Set `forceConvert` to
 * `false` to reject a mismatch. Conversion and sorting can mutate the wrapper.
 *
 * @example
 * ```ts
 * import { saveInfo, wrapper } from '@kvl/bsmap';
 *
 * const info = wrapper.createInfo({ version: 4, song: { title: 'Song' } });
 * const json = saveInfo(info, 4);
 * ```
 *
 * @throws If the source or target version is invalid, conversion fails, or
 * enabled validation rejects the result.
 */
export function saveInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: ISaveOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   options?: ISaveOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | ISaveOptions<'info', TVersion, TWrapper, TSerial>,
   options?: ISaveOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('saveInfo'), 'Saving info to JSON');
   return saveBeatmap('info', data, ver, opt);
}
