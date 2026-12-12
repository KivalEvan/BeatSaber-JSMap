// deno-lint-ignore-file no-explicit-any
import type { ISaveOptions } from '../beatmap/saver/types.ts';
import type { InferBeatmapVersion } from '../beatmap/schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../beatmap/schema/shared/types/schema.ts';
import type { IBaseOptions } from '../types/_bsmapIo.ts';

/** Options for writing a beatmap JSON file. */
export interface IWriteOptions<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends Record<string, any> = Record<string, any>,
   TSerial extends Record<string, any> = Record<string, any>,
> extends IBaseOptions {
   /** Destination filename. Defaults to the wrapper filename for the file type. */
   filename?: string;
   /**
    * Number of indentation spaces passed to `JSON.stringify`.
    *
    * @default 0
    */
   format?: number;
   /** Serialization, validation, conversion, and sorting options. */
   save?: ISaveOptions<TFileType, TVersion, TWrapper, TSerial>;
}
