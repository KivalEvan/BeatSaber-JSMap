import type { IWrapBeatmap } from './types/beatmap.ts';
import type { DeepPartial } from '../../../types/utils.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { copyCustomData } from './_copyCustomData.ts';
import { createDifficulty } from './difficulty.ts';
import { createLightshow } from './lightshow.ts';

/**
 * Create a normalized beatmap with defaults for omitted values.
 * The default version is `-1`. Set a supported source version before saving.
 * Custom data is copied by default. Set `customDataOwnership` to `transfer`
 * to retain its references.
 */
export function createBeatmap(
   data: DeepPartial<IWrapBeatmap> = {},
   options?: IDeserializationOptions,
): IWrapBeatmap {
   return {
      version: data.version ?? -1,
      filename: data.filename ?? 'Unnamed.beatmap.dat',
      lightshowFilename: data.lightshowFilename ?? 'Unnamed.lightshow.dat',
      difficulty: createDifficulty(data.difficulty, options),
      lightshow: createLightshow(data.lightshow, options),
      customData: copyCustomData(data.customData, options),
   };
}
