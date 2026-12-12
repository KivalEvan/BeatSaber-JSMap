import type { IWrapWaypoint } from './types/waypoint.ts';
import type { DeepPartial } from '../../../types/utils.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { copyCustomData } from './_copyCustomData.ts';

export function createWaypoint(
   data: DeepPartial<IWrapWaypoint> = {},
   options?: IDeserializationOptions,
): IWrapWaypoint {
   return {
      time: data.time ?? 0,
      posX: data.posX ?? 0,
      posY: data.posY ?? 0,
      direction: data.direction ?? 0,
      laneRotation: data.laneRotation ?? 0,
      customData: copyCustomData(data.customData, options),
   };
}
