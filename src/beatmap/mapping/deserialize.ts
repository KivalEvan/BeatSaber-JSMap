import { getLogger } from '../../logger.ts';
import type {
   InferBeatmapDeserializationOptions,
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import type { BeatmapFileType, IDeserializationOptions } from '../schema/shared/types/schema.ts';
import { deserializeDifficulty as deserializeV1Difficulty } from '../schema/v1/difficulty.ts';
import { deserializeInfo as deserializeV1Info } from '../schema/v1/info.ts';
import { deserializeAudioData as deserializeV2AudioData } from '../schema/v2/audioData.ts';
import { deserializeDifficulty as deserializeV2Difficulty } from '../schema/v2/difficulty.ts';
import { deserializeInfo as deserializeV2Info } from '../schema/v2/info.ts';
import { deserializeDifficulty as deserializeV3Difficulty } from '../schema/v3/difficulty.ts';
import { deserializeAudioData as deserializeV4AudioData } from '../schema/v4/audioData.ts';
import { deserializeDifficulty as deserializeV4Difficulty } from '../schema/v4/difficulty.ts';
import { deserializeInfo as deserializeV4Info } from '../schema/v4/info.ts';
import { deserializeLightshow as deserializeV4Lightshow } from '../schema/v4/lightshow.ts';

type DeserializerEntry<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
> = {
   deserialize: (
      data: InferBeatmapSerial<TFileType, TVersion>,
      options?: InferBeatmapDeserializationOptions<TFileType, TVersion>,
   ) => InferBeatmapWrapper<TFileType>;
};

type CommonDeserializerEntry<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
> = {
   deserialize: (
      data: InferBeatmapSerial<TFileType, TVersion>,
      options?: IDeserializationOptions,
   ) => InferBeatmapWrapper<TFileType>;
};

/** Maps every supported version of a file type to its deserializer. */
type DeserializerMap<T extends BeatmapFileType> = {
   [TVersion in InferBeatmapVersion<T>]-?: DeserializerEntry<T, TVersion>;
};

/** Deserializer version map for beatmap info. */
export const infoDeserializerMap: DeserializerMap<'info'> = {
   1: { deserialize: deserializeV1Info },
   2: { deserialize: deserializeV2Info },
   4: { deserialize: deserializeV4Info },
};

/** Deserializer version map for beatmap audio data. */
export const audioDataDeserializerMap: DeserializerMap<'audioData'> = {
   2: { deserialize: deserializeV2AudioData },
   4: { deserialize: deserializeV4AudioData },
};

/** Deserializer version map for beatmap difficulty. */
export const difficultyDeserializerMap: DeserializerMap<'difficulty'> = {
   1: { deserialize: deserializeV1Difficulty },
   2: { deserialize: deserializeV2Difficulty },
   3: { deserialize: deserializeV3Difficulty },
   4: { deserialize: deserializeV4Difficulty },
};

/** Deserializer version map for beatmap lightshow. */
export const lightshowDeserializerMap: DeserializerMap<'lightshow'> = {
   4: { deserialize: deserializeV4Lightshow },
};

/** @throws {Error} If no deserializer is registered for the file type and version. */
function resolveDeserializer<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
>(
   map: DeserializerMap<TFileType>,
   type: BeatmapFileType,
   version: TVersion,
): CommonDeserializerEntry<TFileType, TVersion> {
   const entry = map[version];
   if (!entry) {
      throw new Error(
         `Unsupported ${type} beatmap version ${version}, found no matching deserializer.`,
      );
   }
   return entry as CommonDeserializerEntry<TFileType, TVersion>;
}

/**
 * Converts the serial contents of the beatmap into its wrapper form.
 * @param type The beatmap file type.
 * @param version The implied map format of the beatmap file.
 * @param data The serial contents of the beatmap file.
 * @param options The custom data ownership context. The default copies custom data.
 * @returns The newly-transformed wrapper contents of the beatmap file.
 * @throws {Error} If the file type or version has no deserializer or an indexed reference cannot
 * be resolved.
 * @throws {Error} If a v4 color scheme contains an invalid hexadecimal color.
 * @throws {TypeError} If a required v4 color is missing or is not a string.
 */
export function deserializeBeatmap<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TSerial extends InferBeatmapSerial<TFileType, TVersion>,
   TWrapper extends InferBeatmapWrapper<TFileType>,
>(
   type: TFileType,
   version: TVersion,
   data: TSerial,
   options: IDeserializationOptions = { customDataOwnership: 'copy' },
): TWrapper {
   const logger = getLogger();

   logger?.tInfo(
      ['process', 'deserializeBeatmap'],
      `Deserializing serial contents for ${type} from version ${version}`,
   );

   switch (type) {
      case 'info': {
         const deserializer = resolveDeserializer<'info', InferBeatmapVersion<'info'>>(
            infoDeserializerMap,
            'info',
            version as InferBeatmapVersion<'info'>,
         );
         return deserializer.deserialize(
            data as InferBeatmapSerial<'info', InferBeatmapVersion<'info'>>,
            options,
         ) as TWrapper;
      }
      case 'audioData': {
         const deserializer = resolveDeserializer<'audioData', InferBeatmapVersion<'audioData'>>(
            audioDataDeserializerMap,
            'audioData',
            version as InferBeatmapVersion<'audioData'>,
         );
         return deserializer.deserialize(
            data as InferBeatmapSerial<'audioData', InferBeatmapVersion<'audioData'>>,
            options,
         ) as TWrapper;
      }
      case 'difficulty': {
         const deserializer = resolveDeserializer<'difficulty', InferBeatmapVersion<'difficulty'>>(
            difficultyDeserializerMap,
            'difficulty',
            version as InferBeatmapVersion<'difficulty'>,
         );
         return deserializer.deserialize(
            data as InferBeatmapSerial<'difficulty', InferBeatmapVersion<'difficulty'>>,
            options,
         ) as TWrapper;
      }
      case 'lightshow': {
         const deserializer = resolveDeserializer<'lightshow', InferBeatmapVersion<'lightshow'>>(
            lightshowDeserializerMap,
            'lightshow',
            version as InferBeatmapVersion<'lightshow'>,
         );
         return deserializer.deserialize(
            data as InferBeatmapSerial<'lightshow', InferBeatmapVersion<'lightshow'>>,
            options,
         ) as TWrapper;
      }
      default:
         throw new Error(`Unsupported beatmap file type: ${type}`);
   }
}
