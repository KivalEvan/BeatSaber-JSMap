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
 * Writes a lightshow file and returns the serialized JSON object.
 * The default filename is `data.lightshowFilename`.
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
 * import { readLightshowFile, writeLightshowFile } from '@kvl/bsmap';
 *
 * const lightshow = await readLightshowFile('ExpertPlusStandard.lightshow.dat', { directory: './map' });
 * await writeLightshowFile(lightshow, { directory: './output', filename: 'Lightshow.copy.dat' });
 * ```
 */
export function writeLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
/**
 * Writes a lightshow file using the wrapper version.
 *
 * @throws Synchronously if the wrapper or version is invalid, or conversion, serialization,
 * optimization, enabled validation or a save hook fails.
 * @throws Synchronously if path resolution or temporary path reservation fails,
 * the JSON contains a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} Synchronously if JSON serialization encounters a cycle or a BigInt.
 * @throws Rejects if writing or renaming the temporary file fails.
 */
export function writeLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
/**
 * @throws Synchronous save, path and JSON serialization failures propagate.
 * The promise rejects if writing or renaming the temporary file fails.
 */
export function writeLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TSerial> {
   const logger = getLogger();
   logger?.tInfo(tag('writeLightshowFile'), 'Async writing lightshow file');
   return handleWrite<'lightshow', TVersion, TWrapper, TSerial>(
      'lightshow',
      data,
      version,
      options,
   );
}

/**
 * Writes a lightshow file synchronously. See {@linkcode writeLightshowFile} for defaults and side effects.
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
 * import { readLightshowFileSync, writeLightshowFileSync } from '@kvl/bsmap';
 *
 * const lightshow = readLightshowFileSync('ExpertPlusStandard.lightshow.dat', { directory: './map' });
 * writeLightshowFileSync(lightshow, { directory: './output', filename: 'Lightshow.copy.dat' });
 * ```
 */
export function writeLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * Writes a lightshow file synchronously using the wrapper version.
 *
 * @throws If the wrapper or version is invalid, or conversion, serialization, optimization,
 * enabled validation or a save hook fails.
 * @throws If path resolution or temporary path reservation fails, the JSON contains
 * a non-finite number or a `toJSON` method throws.
 * @throws {TypeError} If JSON serialization encounters a cycle or a BigInt.
 * @throws If writing or renaming the temporary file fails.
 */
export function writeLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial;
/**
 * @throws Propagates save, path, JSON serialization and filesystem errors.
 */
export function writeLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial {
   const logger = getLogger();
   logger?.tInfo(tag('writeLightshowFileSync'), 'Sync writing lightshow file');
   return handleWriteSync<'lightshow', TVersion, TWrapper, TSerial>(
      'lightshow',
      data,
      version,
      options,
   );
}
