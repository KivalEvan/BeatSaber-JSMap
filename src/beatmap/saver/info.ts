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
 * @throws {TypeError} If the wrapper or a hook result is not a JSON object, or a v4 color scheme
 * lacks a required color.
 * @throws {Error} If a version is missing or unsupported, a mismatch is disallowed, or conversion,
 * validation, serialization or optimization fails.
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
/**
 * @throws If the input, version or a hook result is invalid, or conversion, validation,
 * serialization or optimization fails.
 */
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
