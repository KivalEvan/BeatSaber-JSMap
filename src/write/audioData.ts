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
 *
 * @throws Synchronously if the wrapper or version is invalid, or conversion, serialization,
 * optimization, enabled validation or a save hook fails.
 * @throws Synchronously if path resolution or temporary path reservation fails,
 * the JSON contains a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} Synchronously if JSON serialization encounters a cycle or a BigInt.
 * @throws Rejects if writing or renaming the temporary file fails.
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
/**
 * Writes an audio data file using the wrapper version.
 *
 * @throws Synchronously if the wrapper or version is invalid, or conversion, serialization,
 * optimization, enabled validation or a save hook fails.
 * @throws Synchronously if path resolution or temporary path reservation fails,
 * the JSON contains a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} Synchronously if JSON serialization encounters a cycle or a BigInt.
 * @throws Rejects if writing or renaming the temporary file fails.
 */
export function writeAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
/**
 * @throws Synchronous save, path and JSON serialization failures propagate.
 * The promise rejects if writing or renaming the temporary file fails.
 */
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
 * @throws If the wrapper or version is invalid, or conversion, serialization, optimization,
 * enabled validation or a save hook fails.
 * @throws If path resolution or temporary path reservation fails, the JSON contains
 * a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} If JSON serialization encounters a cycle or a BigInt.
 * @throws If writing or renaming the temporary file fails.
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
/**
 * Writes an audio data file synchronously using the wrapper version.
 *
 * @throws If the wrapper or version is invalid, or conversion, serialization, optimization,
 * enabled validation or a save hook fails.
 * @throws If path resolution or temporary path reservation fails, the JSON contains
 * a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} If JSON serialization encounters a cycle or a BigInt.
 * @throws If writing or renaming the temporary file fails.
 */
export function writeAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'audioData', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * @throws Propagates save, path, JSON serialization and filesystem errors.
 */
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
