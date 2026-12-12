// deno-lint-ignore-file no-explicit-any
import type { ILoadOptions } from '../beatmap/loader/types.ts';
import type { InferBeatmapVersion } from '../beatmap/schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../beatmap/schema/shared/types/schema.ts';
import type { InferBeatmapWrapper } from '../beatmap/schema/shared/types/infer.ts';
import type { IBaseOptions } from '../types/_bsmapIo.ts';

/** Options for reading a beatmap JSON file. */
export interface IReadOptions<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends Record<string, any> = Record<string, any>,
   TSerial extends Record<string, any> = Record<string, any>,
> extends IBaseOptions {
   /**
    * Loader options. File reads use `customDataOwnership: 'transfer'` by default.
    * Repeated indexed records can share custom data.
    */
   load?: ILoadOptions<TFileType, TVersion, TWrapper, TSerial>;
}

/** A difficulty entry and the beatmap loaded from its filename. */
export interface IBeatmapInfoData<
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
> {
   /** The original difficulty entry from Info. */
   info: Pick<InferBeatmapWrapper<'info'>, 'difficulties'>['difficulties'][number];
   beatmap: TWrapper;
}
