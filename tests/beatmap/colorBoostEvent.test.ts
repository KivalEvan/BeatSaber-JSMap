import { assertObjectMatch } from '../assert.ts';
import {
   assertEquals,
   ColorBoostEvent,
   deserializeV1ColorBoostEvent,
   deserializeV2ColorBoostEvent,
   deserializeV3ColorBoostEvent,
   deserializeV4ColorBoostEvent,
   serializeV1ColorBoostEvent,
   serializeV2ColorBoostEvent,
   serializeV3ColorBoostEvent,
   serializeV4ColorBoostEvent,
   type wrapper,
} from '../deps.ts';

function readWith<T extends object>(deserialize: (data: T) => wrapper.IWrapColorBoostEvent) {
   // Check defaults even when legacy inputs omit required fields.
   return (data: Partial<T>) => new ColorBoostEvent(deserialize(data as T));
}

const schemaList = [
   {
      version: 4,
      read: readWith(deserializeV4ColorBoostEvent),
      serialize: serializeV4ColorBoostEvent,
      partial: { object: { b: 1 }, data: {} },
      enabled: { object: { b: 1 }, data: { b: 1, customData: { test: true } } },
      disabled: {
         object: { b: 0, i: 0, customData: {} },
         data: { b: 0, customData: { test: true } },
      },
   },
   {
      version: 3,
      read: readWith(deserializeV3ColorBoostEvent),
      serialize: serializeV3ColorBoostEvent,
      partial: { b: 1 },
      enabled: { b: 1, o: true, customData: { test: true } },
      disabled: { b: 0, o: false, customData: { test: true } },
   },
   {
      version: 2,
      read: readWith(deserializeV2ColorBoostEvent),
      serialize: serializeV2ColorBoostEvent,
      partial: { _time: 1 },
      enabled: { _time: 1, _type: 5, _value: 1, _floatValue: 0, _customData: { test: true } },
      disabled: { _time: 0, _type: 5, _value: 0, _floatValue: 0, _customData: { test: true } },
   },
   {
      version: 1,
      read: readWith(deserializeV1ColorBoostEvent),
      serialize: serializeV1ColorBoostEvent,
      partial: { _time: 1 },
      enabled: { _time: 1, _type: 5, _value: 1 },
      disabled: { _time: 0, _type: 5, _value: 0 },
   },
] as const;
const BaseClass = ColorBoostEvent;
const defaultValue = ColorBoostEvent.defaultValue;
const nameTag = 'Color Boost Event';

Deno.test(`${nameTag} constructor & create instantiation`, () => {
   let obj = new BaseClass();
   assertObjectMatch(
      obj,
      defaultValue,
      `Unexpected default value for ${nameTag}`,
   );

   obj = BaseClass.create()[0];
   assertObjectMatch(
      obj,
      defaultValue,
      `Unexpected static create default value for ${nameTag}`,
   );

   obj = BaseClass.create({}, {})[1];
   assertObjectMatch(
      obj,
      defaultValue,
      `Unexpected static create from array default value for ${nameTag}`,
   );

   obj = new BaseClass({ time: 1, toggle: true, customData: { test: true } });
   assertObjectMatch(
      obj,
      { time: 1, toggle: true, customData: { test: true } },
      `Unexpected instantiated value for ${nameTag}`,
   );

   obj = new BaseClass({ toggle: true });
   assertObjectMatch(
      obj,
      { ...defaultValue, toggle: true },
      `Unexpected partially instantiated value for ${nameTag}`,
   );
});

for (const { version, read, serialize, partial, enabled, disabled } of schemaList) {
   Deno.test(`V${version} Color Boost Event from JSON instantiation`, () => {
      assertObjectMatch(read({}), defaultValue);
      assertObjectMatch(read(partial), { ...defaultValue, time: 1 });
      assertObjectMatch(read(enabled), {
         time: 1,
         toggle: true,
         customData: version === 1 ? {} : { test: true },
      });
   });

   Deno.test(`V${version} Color Boost Event to JSON object`, () => {
      const event = new BaseClass({ customData: { test: true } });
      assertEquals(serialize(event), disabled);
      event.time = 1;
      event.toggle = true;
      assertEquals(
         serialize(event),
         version === 4 ? { ...enabled, object: { b: 1, i: 0, customData: {} } } : enabled,
      );
   });
}
