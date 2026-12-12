import type { IWrapRotationEvent } from './types/rotationEvent.ts';
import type { DeepPartial } from '../../../types/utils.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { copyCustomData } from './_copyCustomData.ts';

export function createRotationEvent(
   data: DeepPartial<IWrapRotationEvent> = {},
   options?: IDeserializationOptions,
): IWrapRotationEvent {
   return {
      time: data.time ?? 0,
      executionTime: data.executionTime ?? 0,
      rotation: data.rotation ?? 0,
      customData: copyCustomData(data.customData, options),
   };
}
