import type { ICompatibilityOptions } from './types/compatibility.ts';
import type { InferBeatmapVersion, InferBeatmapWrapper } from '../schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../schema/shared/types/schema.ts';
import { compatDifficulty as compatV1Difficulty } from '../schema/v1/compat/difficulty.ts';
import { compatInfo as compatV1Info } from '../schema/v1/compat/info.ts';
import { compatAudioData as compatV2AudioData } from '../schema/v2/compat/audioData.ts';
import { compatDifficulty as compatV2Difficulty } from '../schema/v2/compat/difficulty.ts';
import { compatInfo as compatV2Info } from '../schema/v2/compat/info.ts';
import { compatDifficulty as compatV3Difficulty } from '../schema/v3/compat/difficulty.ts';
import { compatAudioData as compatV4AudioData } from '../schema/v4/compat/audioData.ts';
import { compatDifficulty as compatV4Difficulty } from '../schema/v4/compat/difficulty.ts';
import { compatInfo as compatV4Info } from '../schema/v4/compat/info.ts';
import { compatLightshow as compatV4Lightshow } from '../schema/v4/compat/lightshow.ts';
import { convertBeatmap } from './converter.ts';
import { isSupportedMajorVersion } from '../helpers/version.ts';
import { copyForConverter, previewDifficulty } from './_preview.ts';
import { checkCustomEvents, usesBuiltInConverter } from './_customEvents.ts';
import { getLogger } from '../../logger.ts';

function tag(...rest: string[]): string[] {
   return ['process', ...rest];
}

type CompatibilityMap<T extends BeatmapFileType> = {
   [TVersion in InferBeatmapVersion<T>]: <TWrapper extends InferBeatmapWrapper<T>>(
      data: TWrapper,
      options: ICompatibilityOptions,
   ) => void;
};

/** Compatibility function version map for beatmap info. */
export const infoCompatibilityMap: CompatibilityMap<'info'> = {
   1: compatV1Info,
   2: compatV2Info,
   4: compatV4Info,
} as const satisfies CompatibilityMap<'info'>;

/** Compatibility function version map for beatmap audio data. */
export const audioDataCompatibilityMap: CompatibilityMap<'audioData'> = {
   2: compatV2AudioData,
   4: compatV4AudioData,
} as const satisfies CompatibilityMap<'audioData'>;

/** Compatibility function version map for beatmap difficulty. */
export const difficultyCompatibilityMap: CompatibilityMap<'difficulty'> = {
   1: compatV1Difficulty,
   2: compatV2Difficulty,
   3: compatV3Difficulty,
   4: compatV4Difficulty,
} as const satisfies CompatibilityMap<'difficulty'>;

/** Compatibility function version map for beatmap lightshow. */
export const lightshowCompatibilityMap: CompatibilityMap<'lightshow'> = {
   4: compatV4Lightshow,
} as const satisfies CompatibilityMap<'lightshow'>;

const builtInChecks = { ...difficultyCompatibilityMap };

const defaultOptions: ICompatibilityOptions = {
   enabled: true,
   throwOn: { incompatibleObject: true, mappingExtensions: false },
};

/**
 * Ensures the wrapper contents of a beatmap file has proper compatibility with the indicated map format.
 * For cross-version difficulty checks, preview the conversion without changing the input.
 * Lightshow checks also flag custom events lost when converting the shared wrapper.
 * This does not run serialization, optimization or output schema checks.
 * @param type The beatmap file type.
 * @param data The wrapper contents of the beatmap file.
 * @param version The implied map format of the beatmap file.
 * @param options The options supplied to the compatibility checker.
 * @throws {Error} If an enabled check rejects incompatible data or the conversion preview fails.
 * Competing custom event lists and ambiguous v2 fog can fail even when
 * `throwOn.incompatibleObject` is false.
 * @throws {RangeError} If a v2 difficulty preview encounters an invalid AnimateTrack repeat or
 * nonfinite beat.
 */
export function compatibilityCheck<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper extends InferBeatmapWrapper<TFileType>,
>(
   type: BeatmapFileType,
   data: TWrapper,
   version: TVersion,
   options?: Partial<ICompatibilityOptions>,
): void {
   const logger = getLogger();

   const opt: Required<ICompatibilityOptions> = {
      enabled: options?.enabled ?? defaultOptions.enabled,
      throwOn: {
         ...defaultOptions.throwOn,
         ...options?.throwOn,
      },
   };

   if (!opt.enabled) return;

   logger?.tInfo(
      tag('compatibilityCheck'),
      `Performing compatibility checks for ${type} with version ${version}`,
   );

   // Both file types convert the same wrapper and can consume its custom events.
   if ((type === 'difficulty' || type === 'lightshow') && data.version !== version) {
      checkCustomEvents(data as InferBeatmapWrapper<'difficulty'>, version, opt);
   }

   switch (type) {
      case 'info': {
         const compatFn = infoCompatibilityMap[version as InferBeatmapVersion<'info'>];
         return compatFn(data as InferBeatmapWrapper<'info'>, opt);
      }
      case 'audioData': {
         const compatFn = audioDataCompatibilityMap[version as InferBeatmapVersion<'audioData'>];
         return compatFn(data as InferBeatmapWrapper<'audioData'>, opt);
      }
      case 'difficulty': {
         const target = version as InferBeatmapVersion<'difficulty'>;
         const compatFn = difficultyCompatibilityMap[target];
         const beatmap = data as InferBeatmapWrapper<'difficulty'>;
         if (beatmap.version === target) return compatFn(beatmap, opt);

         const source = beatmap.version as InferBeatmapVersion<'difficulty'>;
         // Replacements may need the whole wrapper, including unrelated lighting.
         const builtIn = isSupportedMajorVersion('difficulty', source) &&
            usesBuiltInConverter(target) && compatFn === builtInChecks[target];
         const converted = builtIn
            ? previewDifficulty(beatmap, target, !!opt.throwOn.mappingExtensions || !!logger)
            : convertBeatmap('difficulty', target, copyForConverter(beatmap), source);
         return compatFn(converted, opt);
      }
      case 'lightshow': {
         const compatFn = lightshowCompatibilityMap[version as InferBeatmapVersion<'lightshow'>];
         return compatFn(data as InferBeatmapWrapper<'lightshow'>, opt);
      }
      default: {
         logger?.tWarn(tag(type), `No compatibility map found. Skipping compatibility checks.`);
      }
   }
}
