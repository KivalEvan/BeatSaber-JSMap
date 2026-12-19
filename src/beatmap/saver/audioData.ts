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
 * Serialize normalized audio timing data to a versioned JSON object.
 * Without a target version, the wrapper's version is used. A different
 * supported target converts the wrapper by default. Set `forceConvert` to
 * `false` to reject a mismatch. Conversion and sorting can mutate the wrapper.
 *
 * @example
 * ```ts
 * import { saveAudioData, wrapper } from '@kvl/bsmap';
 *
 * const audio = wrapper.createAudioData({ version: 4, frequency: 44100 });
 * const json = saveAudioData(audio, 4);
 * ```
 *
 * @throws {TypeError} If the wrapper or a hook result is not a JSON object.
 * @throws {Error} If a version is missing or unsupported, a mismatch is disallowed, or conversion,
 * validation or serialization fails.
 */
export function saveAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: ISaveOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * @throws If the input, version or a hook result is invalid, or conversion, validation or
 * serialization fails.
 */
export function saveAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   options?: ISaveOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial;
export function saveAudioData<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | ISaveOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: ISaveOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const logger = getLogger();
   logger?.tInfo(tag('saveAudioData'), 'Saving audio data to JSON');
   return saveBeatmap('audioData', data, ver, opt);
}
