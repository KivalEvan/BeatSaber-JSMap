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
 * File and serialization errors propagate to the caller.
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
export function writeLightshowFile<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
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
export function writeLightshowFileSync<
   TVersion extends InferBeatmapVersion<'lightshow'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'lightshow'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'lightshow', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'lightshow', TVersion, TWrapper, TSerial>,
): TSerial;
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
