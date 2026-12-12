import { getLogger } from '../../logger.ts';
import type { EnvironmentName } from '../schema/shared/types/environment.ts';
import type { IWrapBeatmapSubset } from '../schema/wrapper/types/beatmap.ts';
import type { ColorArray } from '../../types/colors.ts';
import { ColorScheme, EnvironmentSchemeName } from '../misc/colorScheme.ts';

function tag(name: string): string[] {
   return ['convert', name];
}

/**
 * Convert old Chroma color values to Chroma 2 custom data in place.
 *
 * @example
 * ```ts
 * import { ogChromaToV2Chroma, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    lightshow: { basicEvents: [
 *       { time: 0, type: 0, value: 2_000_000_000 + 0xff0000 },
 *       { time: 1, type: 0, value: 5 },
 *    ] },
 * });
 * ogChromaToV2Chroma(beatmap);
 * console.log(beatmap.lightshow.basicEvents[0].customData.color); // [1, 0, 0]
 * ```
 */
export function ogChromaToV2Chroma<
   T extends IWrapBeatmapSubset<'basicEvents', 'type' | 'value' | 'customData'>,
>(data: T, environment: EnvironmentName = 'DefaultEnvironment'): T {
   const logger = getLogger();

   logger?.tInfo(
      tag('ogChromaToV2Chroma'),
      'Converting old Chroma event value to Chroma event customData',
   );
   const events: T['lightshow']['basicEvents'] = data.lightshow.basicEvents;
   const newEvents: T['lightshow']['basicEvents'] = [];
   const colorScheme = ColorScheme[EnvironmentSchemeName[environment]];
   const defaultLeftLight: ColorArray = [
      colorScheme._envColorLeft!.r,
      colorScheme._envColorLeft!.g,
      colorScheme._envColorLeft!.b,
   ];
   const defaultRightLight: ColorArray = [
      colorScheme._envColorRight!.r,
      colorScheme._envColorRight!.g,
      colorScheme._envColorRight!.b,
   ];
   const oldChromaColorConvert = (rgb: number): ColorArray => {
      rgb = rgb - 2000000000;
      const red = (rgb >> 16) & 0x0ff;
      const green = (rgb >> 8) & 0x0ff;
      const blue = rgb & 0x0ff;
      return [red / 255, green / 255, blue / 255];
   };
   const currentColor: { [key: number]: ColorArray | null } = {};
   for (const ev of events) {
      let noChromaColor = false;
      if (ev.value >= 2000000000) {
         currentColor[ev.type] = oldChromaColorConvert(ev.value);
      }
      if (!currentColor[ev.type]) {
         noChromaColor = true;
         currentColor[ev.type] = ev.value >= 1 && ev.value <= 4
            ? defaultRightLight
            : ev.value >= 5 && ev.value <= 8
            ? defaultLeftLight
            : [1, 1, 1];
      }
      if (ev.value === 4) {
         ev.value = 0;
      }
      if (ev.value !== 0 && !(ev.value >= 2000000000)) {
         if (ev.customData && !ev.customData._color) {
            ev.customData.color = currentColor[ev.type]!;
         }
         if (!ev.customData) {
            ev.customData = { color: currentColor[ev.type]! };
         }
      }
      if (!(ev.value >= 2000000000)) {
         newEvents.push(ev);
         if (noChromaColor) {
            currentColor[ev.type] = null;
         }
      }
   }
   data.lightshow.basicEvents = newEvents;

   return data;
}
