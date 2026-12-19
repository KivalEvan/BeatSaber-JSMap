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
 * Load audio timing data JSON into a normalized wrapper.
 * Without a target version, the loader uses the detected source version.
 * If the version is absent, it uses the format’s fallback version.
 * A different supported target converts the wrapper by default. Set
 * `forceConvert` to `false` to reject a mismatch.
 *
 * @example
 * ```ts
 * import { loadAudioData } from '@kvl/bsmap';
 *
 * const audio = loadAudioData({
 *    version: '4.0.0',
 *    songChecksum: '',
 *    songSampleCount: 44100,
 *    songFrequency: 44100,
 *    bpmData: [{ si: 0, ei: 44100, sb: 0, eb: 2 }],
 *    lufsData: [],
 * }, 4);
 * ```
 *
 * @throws {TypeError} If the input or a hook result is not a JSON object, or a version field is
 * not a string.
 * @throws {Error} If a version is malformed or unsupported, conversion is disallowed or fails, or
 * enabled schema validation rejects the data.
 */
export function loadAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null,
   options?: ILoadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * @throws If the input, version or a hook result is invalid, or validation, deserialization or
 * conversion fails.
 */
export function loadAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   json: TSerial,
   options?: ILoadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper;
export function loadAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   json: TSerial,
   version?: TVersion | null | ILoadOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: ILoadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('loadAudioData'), 'Loading audio data from JSON');
   return loadBeatmap('audioData', json, ver, opt);
}
