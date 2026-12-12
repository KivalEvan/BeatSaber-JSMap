import type { IBasicEvent } from '../../schema/v3/types/basicEvent.ts';
import type { IEvent } from '../../schema/v2/types/event.ts';
import { copyRenamedKeys } from './_helpers.ts';
import { isEmpty } from '../../../utils/misc/json.ts';

const names = {
   color: '_color',
   lightID: '_lightID',
   easing: '_easing',
   lerpType: '_lerpType',
   nameFilter: '_nameFilter',
   rotation: '_rotation',
   step: '_step',
   prop: '_prop',
   speed: '_speed',
   direction: '_direction',
   lockRotation: '_lockPosition',
};

export default function (
   customData?: IBasicEvent['customData'],
): NonNullable<IEvent['_customData']> {
   if (!customData || isEmpty(customData)) return {};
   return copyRenamedKeys(customData, names);
}
