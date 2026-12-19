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
 * Load Info data JSON into a normalized wrapper.
 * Without a target version, the loader uses the detected source version.
 * Versionless legacy Info is identified by its fields. Other versionless Info
 * uses the format’s fallback version.
 * A different supported target converts the wrapper by default. Set
 * `forceConvert` to `false` to reject a mismatch.
 *
 * @example
 * ```ts
 * import { loadInfo, v4, wrapper } from '@kvl/bsmap';
 *
 * const json = v4.serializeInfo(wrapper.createInfo({ song: { title: 'Song' } }));
 * const info = loadInfo(json, 4);
 * ```
 *
 * @throws {TypeError} If the input or a hook result is not a JSON object, a version field is
 * not a string, or a required v4 color is missing or not a string.
 * @throws {Error} If a version is invalid or unsupported, a v4 color is not valid hexadecimal,
 * or validation or conversion fails.
 */
export function loadInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null,
   options?: ILoadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * @throws If the input, version or a hook result is invalid, or validation, deserialization or
 * conversion fails.
 */
export function loadInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   json: TSerial,
   options?: ILoadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper;
export function loadInfo<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null | ILoadOptions<'info', TVersion, TWrapper, TSerial>,
   options?: ILoadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('loadInfo'), 'Loading info from JSON');
   return loadBeatmap('info', json, ver, opt);
}
