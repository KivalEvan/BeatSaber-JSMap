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
 * Writes a difficulty file and returns the serialized JSON object.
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
 * import { readDifficultyFile, writeDifficultyFile } from '@kvl/bsmap';
 *
 * const beatmap = await readDifficultyFile('ExpertStandard.dat', { directory: './map' });
 * await writeDifficultyFile(beatmap, { directory: './output', filename: 'ExpertStandard.copy.dat' });
 * ```
 */
export function writeDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
/**
 * Writes a difficulty file using the wrapper version.
 *
 * @throws Synchronously if the wrapper or version is invalid, or conversion, serialization,
 * optimization, enabled validation or a save hook fails.
 * @throws Synchronously if path resolution or temporary path reservation fails,
 * the JSON contains a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} Synchronously if JSON serialization encounters a cycle or a BigInt.
 * @throws Rejects if writing or renaming the temporary file fails.
 */
export function writeDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
/**
 * @throws Synchronous save, path and JSON serialization failures propagate.
 * The promise rejects if writing or renaming the temporary file fails.
 */
export function writeDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TSerial> {
   const logger = getLogger();
   logger?.tInfo(tag('writeDifficultyFile'), 'Async writing difficulty file');
   return handleWrite<'difficulty', TVersion, TWrapper, TSerial>(
      'difficulty',
      data,
      version,
      options,
   );
}

/**
 * Writes a difficulty file synchronously. See {@linkcode writeDifficultyFile} for defaults and side effects.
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
 * import { readDifficultyFileSync, writeDifficultyFileSync } from '@kvl/bsmap';
 *
 * const beatmap = readDifficultyFileSync('ExpertStandard.dat', { directory: './map' });
 * writeDifficultyFileSync(beatmap, { directory: './output', filename: 'ExpertStandard.copy.dat' });
 * ```
 */
export function writeDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * Writes a difficulty file synchronously using the wrapper version.
 *
 * @throws If the wrapper or version is invalid, or conversion, serialization, optimization,
 * enabled validation or a save hook fails.
 * @throws If path resolution or temporary path reservation fails, the JSON contains
 * a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} If JSON serialization encounters a cycle or a BigInt.
 * @throws If writing or renaming the temporary file fails.
 */
export function writeDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * @throws Propagates save, path, JSON serialization and filesystem errors.
 */
export function writeDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial {
   const logger = getLogger();
   logger?.tInfo(tag('writeDifficultyFileSync'), 'Sync writing difficulty file');
   return handleWriteSync<'difficulty', TVersion, TWrapper, TSerial>(
      'difficulty',
      data,
      version,
      options,
   );
}
