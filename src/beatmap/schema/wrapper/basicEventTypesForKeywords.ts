import type { IWrapBasicEventTypesForKeywords } from './types/basicEventTypesForKeywords.ts';
import type { DeepPartial } from '../../../types/utils.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { copyCustomData } from './_copyCustomData.ts';

export function createBasicEventTypesForKeywords(
   data: DeepPartial<IWrapBasicEventTypesForKeywords> = {},
   options?: IDeserializationOptions,
): IWrapBasicEventTypesForKeywords {
   return {
      keyword: data.keyword ?? '',
      events: data.events ?? [],
      customData: copyCustomData(data.customData, options),
   };
}
