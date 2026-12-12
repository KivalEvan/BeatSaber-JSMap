import type { LooseAutocomplete } from '../../../../types/utils.ts';
import type { IWrapBaseItem } from './baseItem.ts';

/**
 * Shared filename and source version for normalized beatmap files.
 */
export interface IWrapBaseFile<T extends string = ''> {
   filename: LooseAutocomplete<T>;

   /**
    * The loaded major version, or `-1` for a new wrapper.
    * Saving uses this as the source version and as the target when no target
    * is given. Set a supported source version before saving. An explicit target
    * must also be supported for the file type. See `InferBeatmapSourceVersion`
    * and `InferBeatmapVersion`.
    *
    * @default -1
    */
   version: number;
}

export type IWrapBeatmapFile<T extends string = ''> =
   & IWrapBaseFile<T>
   & IWrapBaseItem;
