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
 * File and serialization errors propagate to the caller.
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
export function writeDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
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
export function writeDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TSerial;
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
