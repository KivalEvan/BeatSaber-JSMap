// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import type { GenericBeatmapFilename } from '../beatmap/schema/shared/types/filename.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { IReadOptions } from './types.ts';
import type { LooseAutocomplete } from '../types/utils.ts';
import { handleRead, handleReadSync, tag } from './_main.ts';

/**
 * Reads a difficulty file and returns its wrapper.
 * Relative paths use `options.directory`, then `globals.directory`.
 * A target version converts mismatched input by default. Without one, the detected version is used.
 * If the file has no version, the reader identifies or assumes its format.
 * A v4 lightshow file is read separately.
 *
 * @example
 * ```ts
 * import { readDifficultyFile } from '@kvl/bsmap';
 *
 * const beatmap = await readDifficultyFile('ExpertStandard.dat', { directory: './map' });
 * ```
 */
export function readDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readDifficultyFile<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   version?: TVersion | null | IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): Promise<TWrapper> {
   const logger = getLogger();
   logger?.tInfo(tag('readDifficultyFile'), 'Async reading difficulty file');
   return handleRead<'difficulty', TVersion, TWrapper, TSerial>(
      'difficulty',
      path,
      version,
      options,
   );
}

/**
 * Reads a difficulty file synchronously. See {@linkcode readDifficultyFile} for defaults.
 *
 * @example
 * ```ts
 * import { readDifficultyFileSync } from '@kvl/bsmap';
 *
 * const beatmap = readDifficultyFileSync('ExpertStandard.dat', { directory: './map' });
 * ```
 */
export function readDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readDifficultyFileSync<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'difficulty', TVersion>,
>(
   path: LooseAutocomplete<GenericBeatmapFilename>,
   version?: TVersion | null | IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
): TWrapper {
   const logger = getLogger();
   logger?.tInfo(tag('readDifficultyFileSync'), 'Sync reading difficulty file');
   return handleReadSync<'difficulty', TVersion, TWrapper, TSerial>(
      'difficulty',
      path,
      version,
      options,
   );
}
