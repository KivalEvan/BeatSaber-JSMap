import type { CharacteristicName } from '../../shared/types/characteristic.ts';
import type { EnvironmentName } from '../../shared/types/environment.ts';
import type { DifficultyName } from '../../shared/types/difficulty.ts';
import type { IItem } from './item.ts';
import type { ICustomDataInfo } from './custom/info.ts';
import type { ICustomDataInfoBeatmap } from './custom/info.ts';

/**
 * V4 Info.dat metadata and references to the song's files and beatmaps.
 */
export interface IInfo extends IItem {
   version: '4.0.0' | '4.0.1';
   song: IInfoSong;
   audio: IInfoAudio;
   songPreviewFilename: string;
   coverImageFilename: string;
   /** Environments referenced by `difficultyBeatmaps[].environmentNameIdx`. */
   environmentNames: EnvironmentName[];
   /** Schemes referenced by `difficultyBeatmaps[].beatmapColorSchemeIdx`. */
   colorSchemes: IInfoColorScheme[];
   difficultyBeatmaps: IInfoBeatmap[];
   customData?: ICustomDataInfo;
}

/**
 * Song schema for v4 `Info`.
 */
export interface IInfoSong {
   title: string;
   subTitle: string;
   author: string;
}

/**
 * Audio schema for v4 `Info`.
 */
export interface IInfoAudio {
   /** Filename of the full song audio. */
   songFilename: string;
   /**
    * Song length in seconds.
    *
    * **Type:** `f32`
    */
   songDuration: number;
   /** Filename of the v4 audio timing data. */
   audioDataFilename: string;
   /**
    * Base tempo in beats per minute.
    *
    * **Type:** `f32`
    */
   bpm: number;
   /**
    * Integrated song loudness in LUFS.
    *
    * **Type:** `f32`
    */
   lufs: number;
   /**
    * Start of the preview in seconds.
    *
    * **Type:** `f32`
    */
   previewStartTime: number;
   /**
    * Preview length in seconds.
    *
    * **Type:** `f32`
    */
   previewDuration: number;
}

/**
 * A v4 color scheme. Color values are hexadecimal strings such as `"C81414FF"`.
 */
export interface IInfoColorScheme {
   colorSchemeName: string;
   overrideNotes: boolean;
   saberAColor: string; // hex, all of them below
   saberBColor: string;
   obstaclesColor: string;
   overrideLights: boolean;
   environmentColor0: string;
   environmentColor1: string;
   environmentColorW?: string;
   environmentColor0Boost: string;
   environmentColor1Boost: string;
   environmentColorWBoost?: string;
}

/**
 * Beatmap authors schema for v4 `Info Beatmap`.
 */
export interface IInfoBeatmapAuthors {
   mappers: string[];
   lighters: string[];
}

/**
 * Schema for v4 `Info Beatmap`.
 */
export interface IInfoBeatmap extends IItem {
   characteristic: CharacteristicName;
   difficulty: DifficultyName;
   beatmapAuthors: IInfoBeatmapAuthors;
   /**
    * Zero-based index into `environmentNames`.
    *
    * **Type:** `i32`
    */
   environmentNameIdx: number;
   /**
    * Index into `colorSchemes`, or `-1` to use the environment scheme.
    *
    * **Type:** `i32`
    */
   beatmapColorSchemeIdx: number;
   /**
    * Base note jump speed for this difficulty.
    *
    * **Type:** `f32`
    */
   noteJumpMovementSpeed: number;
   /**
    * Note jump start offset in beats.
    *
    * **Type:** `f32`
    */
   noteJumpStartBeatOffset: number;
   /** Filename of the v4 lightshow. */
   lightshowDataFilename: string;
   /** Filename of the beatmap difficulty. */
   beatmapDataFilename: string;
   customData?: ICustomDataInfoBeatmap;
}
