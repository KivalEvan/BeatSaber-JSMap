// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { IReadOptions } from './types.ts';
import type { LooseAutocomplete } from '../types/utils.ts';
import { handleRead, handleReadSync, tag } from './_main.ts';

/**
 * Reads an Info file and returns its wrapper.
 * Relative paths use `options.directory`, then `globals.directory`.
 * A target version converts mismatched input by default. Without one, the detected version is used.
 * If the file has no version, the reader identifies or assumes its format.
 * The default path is `Info.dat`.
 *
 * @example
 * ```ts
 * import { readInfoFile } from '@kvl/bsmap';
 *
 * const info = await readInfoFile('Info.dat', { directory: './map' });
 * ```
 */
export function readInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path?: LooseAutocomplete<'Info.dat' | 'info.dat'>,
   version?: TVersion | null,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path?: LooseAutocomplete<'Info.dat' | 'info.dat'>,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TWrapper>;
export function readInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path: LooseAutocomplete<'Info.dat' | 'info.dat'> = 'Info.dat',
   version?: TVersion | null | IReadOptions<'info', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TWrapper> {
   const logger = getLogger();
   logger?.tInfo(tag('readInfoFile'), 'Async reading info file');
   return handleRead<'info', TVersion, TWrapper, TSerial>('info', path, version, options);
}

/**
 * Reads an Info file synchronously. See {@linkcode readInfoFile} for defaults.
 *
 * @example
 * ```ts
 * import { readInfoFileSync } from '@kvl/bsmap';
 *
 * const info = readInfoFileSync('Info.dat', { directory: './map' });
 * ```
 */
export function readInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path?: LooseAutocomplete<'Info.dat' | 'info.dat'>,
   version?: TVersion | null,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path?: LooseAutocomplete<'Info.dat' | 'info.dat'>,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper;
export function readInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   path: LooseAutocomplete<'Info.dat' | 'info.dat'> = 'Info.dat',
   version?: TVersion | null | IReadOptions<'info', TVersion, TWrapper, TSerial>,
   options?: IReadOptions<'info', TVersion, TWrapper, TSerial>,
): TWrapper {
   const logger = getLogger();
   logger?.tInfo(tag('readInfoFileSync'), 'Sync reading info file');
   return handleReadSync<'info', TVersion, TWrapper, TSerial>('info', path, version, options);
}
