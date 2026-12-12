import type { IEvent } from '../../schema/v2/types/event.ts';
import type { IBasicEvent } from '../../schema/v3/types/basicEvent.ts';
import { isEmpty } from '../../../utils/misc/json.ts';
import { copyRenamedKeys } from './_helpers.ts';

const names = {
   _color: 'color',
   _lightID: 'lightID',
   _easing: 'easing',
   _lerpType: 'lerpType',
   _nameFilter: 'nameFilter',
   _rotation: 'rotation',
   _step: 'step',
   _prop: 'prop',
   _direction: 'direction',
   _lockPosition: 'lockRotation',
   _speed: 'speed',
   _preciseSpeed: null,
   _propID: null,
   _lightGradient: null,
   _reset: null,
   _counterSpin: null,
   _stepMult: null,
   _propMult: null,
   _speedMult: null,
};

export default function (
   customData?: IEvent['_customData'],
): NonNullable<IBasicEvent['customData']> {
   if (!customData || isEmpty(customData)) return {};
   const cd = copyRenamedKeys(customData, names);
   if (typeof customData._preciseSpeed === 'number') cd.speed = customData._preciseSpeed;
   return cd;
}
