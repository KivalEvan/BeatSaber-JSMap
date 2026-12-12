import type { LooseAutocomplete } from '../../../../types/utils.ts';
import type { EnvironmentV3Name } from '../../shared/types/environment.ts';
import type { CharacteristicName } from '../../shared/types/characteristic.ts';
import type { DifficultyName, DifficultyRank } from '../../shared/types/difficulty.ts';
import type { EnvironmentV2Name } from '../../shared/types/environment.ts';
import type { ICustomInfo, ICustomInfoDifficulty } from './custom/info.ts';

export type GenericJSONFilename = `${DifficultyName}${
   | CharacteristicName
   | ''}.json`;

/**
 * Schema for v1 `Info`.
 */
export interface IInfo extends ICustomInfo {
   songName: string;
   songSubName: string;
   authorName: string;
   /** **Type:** `f32` */
   beatsPerMinute: number;
   /** **Type:** `f32` */
   previewStartTime: number;
   /** **Type:** `f32` */
   previewDuration: number;
   coverImagePath: string;
   environmentName: EnvironmentV2Name | EnvironmentV3Name;
   difficultyLevels: IInfoDifficulty[];
   /** If a difficulty omits `characteristic`, JSMap uses `OneSaber` when true and `Standard` when false. */
   oneSaber: boolean;
}

type DifficultyRankOld = 2 | 4 | 6 | 8 | 10;

/**
 * Schema for v1 `Info Difficulty`.
 */
export interface IInfoDifficulty extends ICustomInfoDifficulty {
   difficulty: DifficultyName;
   /** **Type:** `i32` ({@linkcode [schema].DifficultyRank | DifficultyRank}). Legacy ranks use `2`, `4`, `6`, `8`, or `10`. */
   difficultyRank: DifficultyRankOld | DifficultyRank;
   audioPath: string;
   jsonPath: LooseAutocomplete<GenericJSONFilename>;
   characteristic?: CharacteristicName;
}
