import type { IWrapFxEventInt } from './types/fxEventInt.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { copyCustomData } from './_copyCustomData.ts';

export function createFxEventInt(
   data: Partial<IWrapFxEventInt> = {},
   options?: IDeserializationOptions,
): IWrapFxEventInt {
   return {
      time: data.time ?? 0,
      previous: data.previous ?? 0,
      value: data.value ?? 0,
      customData: copyCustomData(data.customData, options),
   };
}
