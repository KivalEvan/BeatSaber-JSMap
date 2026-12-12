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
 * Writes an Info file and returns the serialized JSON object.
 * The default filename is `data.filename`.
 * Relative filenames use `options.directory`, then `globals.directory`.
 * The wrapper version is used unless a target version is supplied.
 * By default, saving sorts supported wrappers and converts mismatched versions in place.
 * File and serialization errors propagate to the caller.
 *
 * @example
 * ```ts
 * import { readInfoFile, writeInfoFile } from '@kvl/bsmap';
 *
 * const info = await readInfoFile('Info.dat', { directory: './map' });
 * await writeInfoFile(info, { directory: './output', filename: 'Info.copy.dat' });
 * ```
 */
export function writeInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
export function writeInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TSerial>;
export function writeInfoFile<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'info', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): Promise<TSerial> {
   const logger = getLogger();
   logger?.tInfo(tag('writeInfoFile'), 'Async writing info file');
   return handleWrite<'info', TVersion, TWrapper, TSerial>('info', data, version, options);
}

/**
 * Writes an Info file synchronously. See {@linkcode writeInfoFile} for defaults and side effects.
 *
 * @example
 * ```ts
 * import { readInfoFileSync, writeInfoFileSync } from '@kvl/bsmap';
 *
 * const info = readInfoFileSync('Info.dat', { directory: './map' });
 * writeInfoFileSync(info, { directory: './output', filename: 'Info.copy.dat' });
 * ```
 */
export function writeInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial;
export function writeInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial;
export function writeInfoFileSync<
   TVersion extends InferBeatmapVersion<'info'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'info'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<'info', TVersion>,
>(
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<'info', TVersion, TWrapper, TSerial>,
   options?: IWriteOptions<'info', TVersion, TWrapper, TSerial>,
): TSerial {
   const logger = getLogger();
   logger?.tInfo(tag('writeInfoFileSync'), 'Sync writing info file');
   return handleWriteSync<'info', TVersion, TWrapper, TSerial>('info', data, version, options);
}
