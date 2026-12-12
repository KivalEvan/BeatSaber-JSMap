import type { IColor } from '../../../../types/colors.ts';
import type { LooseAutocomplete } from '../../../../types/utils.ts';
import type { CharacteristicName } from '../../shared/types/characteristic.ts';
import type { DifficultyName, DifficultyRank } from '../../shared/types/difficulty.ts';
import type {
   Environment360Name,
   EnvironmentName,
   EnvironmentV2Name,
   EnvironmentV3Name,
} from '../../shared/types/environment.ts';
import type { GenericBeatmapFilename } from '../../shared/types/filename.ts';
import type {
   ICustomDataInfo,
   ICustomDataInfoDifficulty,
   ICustomDataInfoSet,
} from './custom/info.ts';

/**
 * Schema for v2 `Info`.
 */
export interface IInfo {
   _version: `2.${0 | 1}.0`;
   _songName: string;
   _songSubName: string;
   _songAuthorName: string;
   _levelAuthorName: string;
   /**
    * Song tempo in beats per minute.
    *
    * **Type:** `f32`
    */
   _beatsPerMinute: number;
   /**
    * **Type:** `f32`
    */
   _shuffle: number;
   /**
    * **Type:** `f32`
    */
   _shufflePeriod: number;
   /**
    * Preview start time in seconds.
    *
    * **Type:** `f32`
    */
   _previewStartTime: number;
   /**
    * Preview duration in seconds.
    *
    * **Type:** `f32`
    */
   _previewDuration: number;
   _songFilename: string;
   _coverImageFilename: string;
   _environmentName: EnvironmentV2Name | EnvironmentV3Name;
   _allDirectionsEnvironmentName?: Environment360Name;
   _environmentNames?: EnvironmentName[];
   _colorSchemes?: IInfoColorScheme[];
   /**
    * Song time offset in seconds.
    *
    * **Type:** `f32`
    */
   _songTimeOffset: number;
   _customData?: ICustomDataInfo;
   _difficultyBeatmapSets: IInfoSet[];
}

/**
 * Color scheme schema for v2 `Info`.
 */
export interface IInfoColorScheme {
   useOverride: boolean;
   colorScheme: IInfoColorSchemeData;
}

/**
 * Color scheme data schema for v2 `Info`.
 */
export interface IInfoColorSchemeData {
   colorSchemeId: string;
   saberAColor: Required<IColor>;
   saberBColor: Required<IColor>;
   environmentColor0: Required<IColor>;
   environmentColor1: Required<IColor>;
   environmentColorW?: Required<IColor>;
   obstaclesColor: Required<IColor>;
   environmentColor0Boost: Required<IColor>;
   environmentColor1Boost: Required<IColor>;
   environmentColorWBoost?: Required<IColor>;
}

/**
 * Set schema for v2 `Info`.
 */
export interface IInfoSet {
   /**
    * **Type:** {@linkcode CharacteristicName}
    */
   _beatmapCharacteristicName: CharacteristicName;
   _difficultyBeatmaps: IInfoDifficulty[];
   _customData?: ICustomDataInfoSet;
}

/**
 * Schema for v2 `Info Difficulty`.
 */
export interface IInfoDifficulty {
   /**
    * **Type:** {@linkcode DifficultyName}
    */
   _difficulty: DifficultyName;
   /**
    * **Type:** `i32` ({@linkcode [schema].DifficultyRank | DifficultyRank})
    */
   _difficultyRank: DifficultyRank;
   _beatmapFilename: LooseAutocomplete<GenericBeatmapFilename>;
   /**
    * Note jump speed in game units per second.
    *
    * **Type:** `f32`
    */
   _noteJumpMovementSpeed: number;
   /**
    * Note jump start offset in beats.
    *
    * **Type:** `f32`
    */
   _noteJumpStartBeatOffset: number;
   /**
    * Index into `_colorSchemes`. `-1` uses the environment color scheme.
    *
    * **Type:** `i32`
    */
   _beatmapColorSchemeIdx: number;
   /**
    * Index into `_environmentNames`.
    *
    * **Type:** `i32`
    */
   _environmentNameIdx: number;
   _customData?: ICustomDataInfoDifficulty;
}
