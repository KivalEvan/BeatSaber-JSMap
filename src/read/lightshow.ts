// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import type { GenericLightshowFilename } from '../beatmap/schema/shared/types/filename.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { IReadOptions } from './types.ts';
import type { LooseAutocomplete } from '../types/utils.ts';
import { handleRead, handleReadSync, tag } from './_main.ts';

/**
 * Reads a lightshow file and returns its wrapper.
 * Relative paths use `options.directory`, then `globals.directory`.
 * A target version converts mismatched input by default. Without one, the detected version is used.
 * If the file has no version, the reader identifies or assumes its format.
 *
 * @example
 * ```ts
 * import { readLightshowFile } from '@kvl/bsmap';
 *
 * const lightshow = await readLightshowFile('ExpertPlusStandard.lightshow.dat', { directory: './map' });
 * ```
 */
export function readLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   version?: TVersion | null | IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TWrapper> {
   const logger = getLogger();
   logger?.tInfo(tag('readLightshowFile'), 'Async reading lightshow file');
   return handleRead<'lightshow', TVersion, TWrapper, TSerial>('lightshow', path, version, options);
}

/**
 * Reads a lightshow file synchronously. See {@linkcode readLightshowFile} for defaults.
 *
 * @example
 * ```ts
 * import { readLightshowFileSync } from '@kvl/bsmap';
 *
 * const lightshow = readLightshowFileSync('ExpertPlusStandard.lightshow.dat', { directory: './map' });
 * ```
 */
export function readLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   version?: TVersion | null,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   path: LooseAutocomplete<GenericLightshowFilename>,
   version?: TVersion | null | IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TWrapper {
   const logger = getLogger();
   logger?.tInfo(tag('readLightshowFileSync'), 'Sync reading lightshow file');
   return handleReadSync<'lightshow', TVersion, TWrapper, TSerial>(
      'lightshow',
      path,
      version,
      options,
   );
}
