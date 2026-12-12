// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { IWriteOptions } from './types.ts';
import { handleWrite, handleWriteSync, tag } from './_main.ts';

/**
 * Writes an audio data file and returns the serialized JSON object.
 * The default filename is `data.filename`.
 * Relative filenames use `options.directory`, then `globals.directory`.
 * The wrapper version is used unless a target version is supplied.
 * By default, saving sorts supported wrappers and converts mismatched versions in place.
 * File and serialization errors propagate to the caller.
 *
 * @example
 * ```ts
 * import { readAudioDataFile, writeAudioDataFile } from '@kvl/bsmap';
 *
 * const audioData = await readAudioDataFile('AudioData.dat', { directory: './map' });
 * await writeAudioDataFile(audioData, { directory: './output', filename: 'AudioData.copy.dat' });
 * ```
 */
export function writeAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
export function writeAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
export function writeAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TSerial> {
   const logger = getLogger();
   logger?.tInfo(tag('writeAudioDataFile'), 'Async writing audio data file');
   return handleWrite<'audioData', TVersion, TWrapper, TSerial>(
      'audioData',
      data,
      version,
      options,
   );
}

/**
 * Writes an audio data file synchronously. See {@linkcode writeAudioDataFile} for defaults and side effects.
 *
 * @example
 * ```ts
 * import { readAudioDataFileSync, writeAudioDataFileSync } from '@kvl/bsmap';
 *
 * const audioData = readAudioDataFileSync('AudioData.dat', { directory: './map' });
 * writeAudioDataFileSync(audioData, { directory: './output', filename: 'AudioData.copy.dat' });
 * ```
 */
export function writeAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial;
export function writeAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial;
export function writeAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial {
   const logger = getLogger();
   logger?.tInfo(tag('writeAudioDataFileSync'), 'Sync writing audio data file');
   return handleWriteSync<'audioData', TVersion, TWrapper, TSerial>(
      'audioData',
      data,
      version,
      options,
   );
}
