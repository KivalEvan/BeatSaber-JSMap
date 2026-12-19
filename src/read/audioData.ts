// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import type { GenericAudioDataFilename } from '../beatmap/schema/shared/types/filename.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { IReadOptions } from './types.ts';
import type { LooseAutocomplete } from '../types/utils.ts';
import { handleRead, handleReadSync, tag } from './_main.ts';

/**
 * Reads an audio data file and returns its wrapper.
 * Relative paths use `options.directory`, then `globals.directory`.
 * A target version converts mismatched input by default. Without one, the detected version is used.
 * If the file has no version, the reader identifies or assumes its format.
 *
 * @throws Synchronously if resolving the path or starting the file read fails.
 * @throws {SyntaxError} Rejects if the file contains invalid JSON.
 * @throws Rejects if reading fails, the beatmap data or version is invalid, or conversion,
 * enabled validation or a load hook fails.
 *
 * @example
 * ```ts
 * import { readAudioDataFile } from '@kvl/bsmap';
 *
 * const audioData = await readAudioDataFile('AudioData.dat', { directory: './map' });
 * ```
 */
export function readAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
/**
 * Reads an audio data file with automatic version detection.
 *
 * @throws Synchronously if resolving the path or starting the file read fails.
 * @throws {SyntaxError} Rejects if the file contains invalid JSON.
 * @throws Rejects if reading fails, the beatmap data or version is invalid, or conversion,
 * enabled validation or a load hook fails.
 */
export function readAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
/**
 * @throws Synchronous read setup failures propagate.
 * The promise rejects if reading, parsing or loading fails.
 */
export function readAudioDataFile<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   version?: TVersion | null | IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): Promise<TWrapper> {
   const logger = getLogger();
   logger?.tInfo(tag('readAudioDataFile'), 'Async reading audio data file');
   return handleRead<'audioData', TVersion, TWrapper, TSerial>('audioData', path, version, options);
}

/**
 * Reads an audio data file synchronously. See {@linkcode readAudioDataFile} for defaults.
 *
 * @throws If the path cannot be resolved or the file cannot be read.
 * @throws {SyntaxError} If the file contains invalid JSON.
 * @throws If the beatmap data or version is invalid, or conversion, enabled validation
 * or a load hook fails.
 *
 * @example
 * ```ts
 * import { readAudioDataFileSync } from '@kvl/bsmap';
 *
 * const audioData = readAudioDataFileSync('AudioData.dat', { directory: './map' });
 * ```
 */
export function readAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * Reads an audio data file synchronously with automatic version detection.
 *
 * @throws If the path cannot be resolved or the file cannot be read.
 * @throws {SyntaxError} If the file contains invalid JSON.
 * @throws If the beatmap data or version is invalid, or conversion, enabled validation
 * or a load hook fails.
 */
export function readAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper;
/**
 * @throws Propagates path, filesystem, JSON parsing and beatmap loading errors.
 */
export function readAudioDataFileSync<
   TVersion extends InferBeatmapVersion<'audioData'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'audioData'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'audioData', TVersion>,
>(
   path: LooseAutocomplete<GenericAudioDataFilename>,
   version?: TVersion | null | IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'audioData', TVersion, TWrapper, TSerial>,
): TWrapper {
   const logger = getLogger();
   logger?.tInfo(tag('readAudioDataFileSync'), 'Sync reading audio data file');
   return handleReadSync<'audioData', TVersion, TWrapper, TSerial>(
      'audioData',
      path,
      version,
      options,
   );
}
