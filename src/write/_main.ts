// deno-lint-ignore-file no-explicit-any
import { saveBeatmap } from '../beatmap/saver/_main.ts';
import { globals } from '../globals.ts';
import { writeJSONFile, writeJSONFileSync } from '../shims/_json.ts';
import { path } from '../shims/path.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../beatmap/schema/shared/types/schema.ts';
import type { IWriteOptions } from './types.ts';

const defaultOptions = {
   directory: '',
   filename: '',
   format: 0,
   save: {},
} as const;

export function tag(name: string): string[] {
   return ['writer', name];
}

function getFileName(type: BeatmapFileType, data: Record<string, any>): string {
   switch (type) {
      case 'lightshow':
         return data.lightshowFilename;
      default:
         return data.filename;
   }
}

/**
 * Save a beatmap as JSON and write it to the resolved output path.
 *
 * @throws Synchronously if {@linkcode saveBeatmap} fails or the path cannot be resolved.
 * @throws Synchronously if serialization or temporary path reservation fails in
 * {@linkcode writeJSONFile}.
 * @throws Rejects if writing or renaming the temporary file fails.
 */
export function handleWrite<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<TFileType>,
   TSerial extends Record<string, any> = InferBeatmapSerial<
      TFileType,
      TVersion
   >,
>(
   type: TFileType,
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<TFileType, TVersion, TWrapper, TSerial>,
   options: IWriteOptions<TFileType, TVersion, TWrapper, TSerial> = {},
): Promise<TSerial> {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const json = saveBeatmap(type, data, ver, opt.save);
   return writeJSONFile(
      path.resolve(
         opt.directory ?? (globals.directory || defaultOptions.directory),
         opt.filename ?? (getFileName(type, data) || defaultOptions.filename),
      ),
      json,
      opt.format,
   ).then(() => json);
}

/**
 * Save a beatmap as JSON and write it to the resolved output path synchronously.
 *
 * @throws If {@linkcode saveBeatmap} fails or the path cannot be resolved.
 * @throws If {@linkcode writeJSONFileSync} fails to serialize or write the JSON.
 */
export function handleWriteSync<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<TFileType>,
   TSerial extends Record<string, any> = InferBeatmapSerial<
      TFileType,
      TVersion
   >,
>(
   type: TFileType,
   data: TWrapper,
   version?: TVersion | null | IWriteOptions<TFileType, TVersion, TWrapper, TSerial>,
   options: IWriteOptions<TFileType, TVersion, TWrapper, TSerial> = {},
): TSerial {
   const ver = typeof version === 'number' ? version : null;
   const opt = typeof version === 'object' && version !== null ? version : options ?? {};
   const json = saveBeatmap(type, data, ver, opt.save);
   writeJSONFileSync(
      path.resolve(
         opt.directory ?? (globals.directory || defaultOptions.directory),
         opt.filename ?? (getFileName(type, data) || defaultOptions.filename),
      ),
      json,
      opt.format,
   );
   return json;
}
