import * as v from 'valibot';
import type { EnvironmentName } from '../../shared/types/mod.ts';
import type {
   IInfo,
   IInfoAudio,
   IInfoBeatmap,
   IInfoBeatmapAuthors,
   IInfoColorScheme,
   IInfoSong,
} from '../types/info.ts';
import { entity, field, type InferObjectEntries, mask } from '../../_helpers.ts';
import {
   CharacteristicNameSchema,
   CustomDataSchema,
   DifficultyNameSchema,
   VersionSchema,
} from '../../shared/declaration/_common.ts';

/** Schema declaration for v4 `Info Song`. */
export function InfoSongSchema(): v.ObjectSchema<
   InferObjectEntries<IInfoSong>,
   undefined
> {
   return v.object<InferObjectEntries<IInfoSong>>({
      title: field(v.string(), {
         version: '4.0.0',
      }),
      subTitle: field(v.string(), {
         version: '4.0.0',
      }),
      author: field(v.string(), {
         version: '4.0.0',
      }),
   });
}

/** Schema declaration for v4 `Info Audio`. */
export function InfoAudioSchema(): v.ObjectSchema<
   InferObjectEntries<IInfoAudio>,
   undefined
> {
   return v.object<InferObjectEntries<IInfoAudio>>({
      songFilename: field(v.string(), {
         version: '4.0.0',
      }),
      songDuration: field(v.number(), {
         version: '4.0.0',
      }),
      audioDataFilename: field(v.string(), {
         version: '4.0.0',
      }),
      bpm: field(v.number(), {
         version: '4.0.0',
      }),
      lufs: field(v.number(), {
         version: '4.0.0',
      }),
      previewStartTime: field(v.number(), {
         version: '4.0.0',
      }),
      previewDuration: field(v.number(), {
         version: '4.0.0',
      }),
   });
}

/** Schema declaration for v4 `Info Color Scheme`. */
export function InfoColorSchemeSchema(): v.ObjectSchema<
   InferObjectEntries<IInfoColorScheme>,
   undefined
> {
   return v.object<InferObjectEntries<IInfoColorScheme>>({
      colorSchemeName: field(v.string(), {
         version: '4.0.0',
      }),
      overrideNotes: field(v.boolean(), {
         version: '4.0.1',
      }),
      saberAColor: field(v.string(), {
         version: '4.0.0',
      }),
      saberBColor: field(v.string(), {
         version: '4.0.0',
      }),
      obstaclesColor: field(v.string(), {
         version: '4.0.0',
      }),
      overrideLights: field(v.boolean(), {
         version: '4.0.1',
      }),
      environmentColor0: field(v.string(), {
         version: '4.0.0',
      }),
      environmentColor1: field(v.string(), {
         version: '4.0.0',
      }),
      environmentColor0Boost: field(v.string(), {
         version: '4.0.0',
      }),
      environmentColor1Boost: field(v.string(), {
         version: '4.0.0',
      }),
      environmentColorW: field(v.optional(v.string()), {
         version: '4.0.0',
      }),
      environmentColorWBoost: field(v.optional(v.string()), {
         version: '4.0.0',
      }),
   });
}

/** Schema declaration for v4 `Info Beatmap Authors`. */
export function InfoBeatmapAuthorsSchema(): v.ObjectSchema<
   InferObjectEntries<IInfoBeatmapAuthors>,
   undefined
> {
   return v.object<InferObjectEntries<IInfoBeatmapAuthors>>({
      mappers: field(v.array(v.string()), {
         version: '4.0.0',
      }),
      lighters: field(v.array(v.string()), {
         version: '4.0.0',
      }),
   });
}

/** Schema declaration for v4 `Info Beatmap`. */
export function InfoDifficultySchema(): v.ObjectSchema<
   InferObjectEntries<IInfoBeatmap>,
   undefined
> {
   return v.object<InferObjectEntries<IInfoBeatmap>>({
      characteristic: field(CharacteristicNameSchema(), {
         version: '4.0.0',
      }),
      difficulty: field(DifficultyNameSchema(), {
         version: '4.0.0',
      }),
      beatmapAuthors: field(InfoBeatmapAuthorsSchema(), {
         version: '4.0.0',
      }),
      environmentNameIdx: field(v.pipe(v.number(), v.integer()), {
         version: '4.0.0',
      }),
      beatmapColorSchemeIdx: field(v.pipe(v.number(), v.integer()), {
         version: '4.0.0',
      }),
      noteJumpMovementSpeed: field(v.number(), {
         version: '4.0.0',
      }),
      noteJumpStartBeatOffset: field(v.number(), {
         version: '4.0.0',
      }),
      lightshowDataFilename: field(v.string(), {
         version: '4.0.0',
      }),
      beatmapDataFilename: field(v.string(), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}

/** Schema declaration for v4 `Info`. */
export function InfoSchema(): v.ObjectSchema<
   InferObjectEntries<IInfo>,
   undefined
> {
   return entity<InferObjectEntries<IInfo>>((x) => x.version || '4.0.0', {
      version: field(mask<'4.0.0' | '4.0.1'>(VersionSchema()), {
         version: '4.0.0',
      }),
      song: field(InfoSongSchema(), {
         version: '4.0.0',
      }),
      audio: field(InfoAudioSchema(), {
         version: '4.0.0',
      }),
      songPreviewFilename: field(v.string(), {
         version: '4.0.0',
      }),
      coverImageFilename: field(v.string(), {
         version: '4.0.0',
      }),
      environmentNames: field(v.array(mask<EnvironmentName>(v.string())), {
         version: '4.0.0',
      }),
      colorSchemes: field(v.array(InfoColorSchemeSchema()), {
         version: '4.0.0',
      }),
      difficultyBeatmaps: field(v.array(InfoDifficultySchema()), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}
