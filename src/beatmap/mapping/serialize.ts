import { getLogger } from '../../logger.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapSerializationOptions,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../schema/shared/types/schema.ts';
import { serializeDifficulty as serializeV1Difficulty } from '../schema/v1/difficulty.ts';
import { serializeInfo as serializeV1Info } from '../schema/v1/info.ts';
import { serializeAudioData as serializeV2AudioData } from '../schema/v2/audioData.ts';
import { serializeDifficulty as serializeV2Difficulty } from '../schema/v2/difficulty.ts';
import { serializeInfo as serializeV2Info } from '../schema/v2/info.ts';
import { serializeDifficulty as serializeV3Difficulty } from '../schema/v3/difficulty.ts';
import { serializeAudioData as serializeV4AudioData } from '../schema/v4/audioData.ts';
import { serializeDifficulty as serializeV4Difficulty } from '../schema/v4/difficulty.ts';
import { serializeInfo as serializeV4Info } from '../schema/v4/info.ts';
import { serializeLightshow as serializeV4Lightshow } from '../schema/v4/lightshow.ts';

type SerializerArguments<TOptions> = [TOptions] extends [never] ? [] : [options?: TOptions];

interface ISerializerEntry<
   TFileType extends BeatmapFileType = BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType> = InferBeatmapVersion<TFileType>,
> {
   serialize: (
      data: InferBeatmapWrapper<TFileType>,
      ...options: SerializerArguments<InferBeatmapSerializationOptions<TFileType, TVersion>>
   ) => InferBeatmapSerial<TFileType, TVersion>;
}

/** Maps every supported version of a file type to its serializer. */
type SerializerMap<T extends BeatmapFileType> = {
   [TVersion in InferBeatmapVersion<T>]-?: ISerializerEntry<
      T,
      TVersion
   >;
};

/** Serializer version map for beatmap info. */
export const infoSerializerMap: SerializerMap<'info'> = {
   1: { serialize: serializeV1Info },
   2: { serialize: serializeV2Info },
   4: { serialize: serializeV4Info },
};

/** Serializer version map for beatmap audio data. */
export const audioDataSerializerMap: SerializerMap<'audioData'> = {
   2: { serialize: serializeV2AudioData },
   4: { serialize: serializeV4AudioData },
};

/** Serializer version map for beatmap difficulty. */
export const difficultySerializerMap: SerializerMap<'difficulty'> = {
   1: { serialize: serializeV1Difficulty },
   2: { serialize: serializeV2Difficulty },
   3: { serialize: serializeV3Difficulty },
   4: { serialize: serializeV4Difficulty },
};

/** Serializer version map for beatmap lightshow. */
export const lightshowSerializerMap: SerializerMap<'lightshow'> = {
   4: { serialize: serializeV4Lightshow },
};

/** @throws {Error} If no serializer is registered for the file type and version. */
function resolveSerializer(
   map: Partial<Record<number, ISerializerEntry>>,
   type: BeatmapFileType,
   version: number,
): ISerializerEntry {
   const entry = map[version];
   if (!entry) {
      throw new Error(
         `Unsupported ${type} beatmap version ${version}, found no matching serializer.`,
      );
   }
   return entry;
}

/**
 * Converts the wrapper contents of the beatmap into its serial form.
 * @param type The beatmap file type.
 * @param version The map format of the beatmap file.
 * @param data The wrapper contents of the beatmap file.
 * @returns The serialized contents of the beatmap file.
 * Custom serializers can retain or share their output.
 *
 * @throws {Error} If no serializer is registered or serialization fails, including when v4 mixes
 * legacy rotation events with nonzero native lanes.
 * @throws {TypeError} If a v4 color scheme lacks a required color.
 */
export function serializeBeatmap<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends InferBeatmapWrapper<TFileType>,
   TSerial extends InferBeatmapSerial<TFileType, TVersion>,
>(
   type: TFileType,
   version: TVersion,
   data: TWrapper,
): TSerial {
   const serializer = resolveBeatmapSerializer(type, version);
   return serializer.serialize(data) as TSerial;
}

/**
 * @internal Resolve once so saving can establish ownership from the invoked serializer.
 *
 * @throws {Error} If the file type is unknown or the version has no registered serializer.
 */
export function resolveBeatmapSerializer(
   type: BeatmapFileType,
   version: number,
): ISerializerEntry {
   const logger = getLogger();

   logger?.tInfo(
      ['process', 'serializeBeatmap'],
      `Serializing wrapper contents for ${type} to version ${version}`,
   );

   switch (type) {
      case 'info': {
         return resolveSerializer(infoSerializerMap, type, version);
      }
      case 'audioData': {
         return resolveSerializer(audioDataSerializerMap, type, version);
      }
      case 'difficulty': {
         return resolveSerializer(difficultySerializerMap, type, version);
      }
      case 'lightshow': {
         return resolveSerializer(lightshowSerializerMap, type, version);
      }
      default:
         throw new Error(`Unsupported beatmap file type: ${type}`);
   }
}
