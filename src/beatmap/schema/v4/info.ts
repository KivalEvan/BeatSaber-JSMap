import type { IInfo } from './types/info.ts';
import type { IWrapInfo, IWrapInfoColorScheme } from '../wrapper/types/info.ts';
import { colorToHex, hexToRgba, toColorObject } from '../../../utils/colors/convertor.ts';
import { deepCopy } from '../../../utils/misc/json.ts';
import { createInfo } from '../wrapper/info.ts';
import { deserializeInfoBeatmap, serializeInfoBeatmap } from './infoBeatmap.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import type { InferBeatmapDeserializationOptions } from '../shared/types/infer.ts';

/** Serialize beatmap v4 `Info` object into schema object.
 * @param data The unwrapped beatmap object.
 * @returns The serialized schema object.
 * @throws {TypeError} If a required color is missing from a color scheme.
 */
export function serializeInfo(data: IWrapInfo): IInfo {
   return {
      version: '4.0.1',
      song: {
         author: data.song.author,
         title: data.song.title,
         subTitle: data.song.subTitle,
      },
      audio: {
         songFilename: data.audio.filename,
         songDuration: data.audio.duration,
         audioDataFilename: data.audio.audioDataFilename,
         bpm: data.audio.bpm,
         lufs: data.audio.lufs,
         previewStartTime: data.audio.previewStartTime,
         previewDuration: data.audio.previewDuration,
      },
      songPreviewFilename: data.songPreviewFilename,
      coverImageFilename: data.coverImageFilename,
      environmentNames: data.environmentNames.map((e) => e),
      colorSchemes: data.colorSchemes.map((e) => {
         const cs: Required<IInfo>['colorSchemes'][number] = {
            colorSchemeName: e.name,
            overrideNotes: e.overrideNotes,
            overrideLights: e.overrideLights,
            saberAColor: colorToHex(e.saberLeftColor),
            saberBColor: colorToHex(e.saberRightColor),
            environmentColor0: colorToHex(e.environment0Color),
            environmentColor1: colorToHex(e.environment1Color),
            obstaclesColor: colorToHex(e.obstaclesColor),
            environmentColor0Boost: colorToHex(e.environment0ColorBoost),
            environmentColor1Boost: colorToHex(e.environment1ColorBoost),
         };
         if (e.environmentWColor) {
            cs.environmentColorW = colorToHex(e.environmentWColor);
         }
         if (e.environmentWColorBoost) {
            cs.environmentColorWBoost = colorToHex(e.environmentWColorBoost);
         }
         return cs;
      }),
      difficultyBeatmaps: data.difficulties.map((x) => {
         return serializeInfoBeatmap(x);
      }),
      customData: deepCopy(data.customData),
   };
}

/** Deserialize schema object into beatmap v4 `Info` object.
 * @param data The serialized schema object.
 * @param options Deserialization polyfills and custom data ownership options.
 * @returns The unwrapped beatmap object.
 * @throws {TypeError} If a required color is missing or is not a string.
 * @throws {Error} If a color scheme contains an invalid hexadecimal color.
 */
export function deserializeInfo(
   data: IInfo,
   options?: InferBeatmapDeserializationOptions<'info', 4>,
): IWrapInfo {
   const deserializationOptions: IDeserializationOptions = {
      customDataOwnership: options?.customDataOwnership ?? 'copy',
   };
   return createInfo({
      version: 4,
      filename: options?.filename,
      song: {
         author: data.song?.author,
         title: data.song?.title,
         subTitle: data.song?.subTitle,
      },
      audio: {
         filename: data.audio?.songFilename,
         duration: data.audio?.songDuration,
         audioDataFilename: data.audio?.audioDataFilename,
         bpm: data.audio?.bpm,
         lufs: data.audio?.lufs,
         previewStartTime: data.audio?.previewStartTime,
         previewDuration: data.audio?.previewDuration,
      },
      songPreviewFilename: data.songPreviewFilename,
      coverImageFilename: data.coverImageFilename,
      environmentNames: data.environmentNames,
      colorSchemes: data.colorSchemes?.map((e) => {
         const scheme: IWrapInfoColorScheme = {
            name: e?.colorSchemeName ?? '',
            overrideNotes: e?.overrideNotes ?? data.version === '4.0.0',
            overrideLights: e?.overrideLights ?? data.version === '4.0.0',
            saberLeftColor: toColorObject(hexToRgba(e.saberAColor!), true),
            saberRightColor: toColorObject(hexToRgba(e.saberBColor!), true),
            environment0Color: toColorObject(
               hexToRgba(e.environmentColor0!),
               true,
            ),
            environment1Color: toColorObject(
               hexToRgba(e.environmentColor1!),
               true,
            ),
            obstaclesColor: toColorObject(
               hexToRgba(e.obstaclesColor!),
               true,
            ),
            environment0ColorBoost: toColorObject(
               hexToRgba(e.environmentColor0Boost!),
               true,
            ),
            environment1ColorBoost: toColorObject(
               hexToRgba(e.environmentColor1Boost!),
               true,
            ),
         };
         if (e.environmentColorW) {
            scheme.environmentWColor = toColorObject(
               hexToRgba(e.environmentColorW),
               true,
            );
         }
         if (e.environmentColorWBoost) {
            scheme.environmentWColorBoost = toColorObject(
               hexToRgba(e.environmentColorWBoost),
               true,
            );
         }
         return scheme;
      }),
      difficulties: data.difficultyBeatmaps?.map((d) => {
         return deserializeInfoBeatmap(d, deserializationOptions);
      }),
      customData: data.customData,
   }, deserializationOptions);
}
