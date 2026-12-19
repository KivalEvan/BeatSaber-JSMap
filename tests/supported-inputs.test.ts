import {
   assert,
   assertAlmostEquals,
   assertEquals,
   ColorNote,
   isBasicBtsTrack,
   isBasicCarTrack,
   isBasicFloatValueTrack,
   isBasicIntValueTrack,
   isBasicLightTrack,
   isBasicNoneTrack,
   isBasicToggleTrack,
   Obstacle,
   wrapper,
} from './deps.ts';
import { getBasicTracksForEnvironment } from '../src/environment/mod.ts';
import { eventTypeRename } from '../src/extensions/renamer/mod.ts';
import { where } from '../src/extensions/selector/mod.ts';
import type { IWrapGridObject } from '../src/beatmap/schema/wrapper/types/gridObject.ts';
import type { Vector2 } from '../src/types/vector.ts';

Deno.test('Grid comparisons resolve positions for plain note wrappers', () => {
   const source = ColorNote.createOne({ posX: 1, posY: 0 });
   const at = (posX: number, posY: number) => wrapper.createColorNote({ posX, posY });
   assertAlmostEquals(source.getDistance(at(2, 1)), Math.SQRT2);
   assert(source.isVertical(at(1, 1)));
   assert(source.isHorizontal(at(2, 0)));
   assert(source.isDiagonal(at(2, 1)));
   assert(source.isInline(at(1, 0)));
   assert(source.isAdjacent(at(2, 0)));
   assert(source.isWindow(at(3, 1)));
   assert(source.isSlantedWindow(at(3, 1)));
});

Deno.test('Grid comparisons preserve obstacle positions and wrapper callbacks', () => {
   const source = ColorNote.createOne({ posX: 1, posY: 1 });
   const wall = wrapper.createObstacle({ posX: 1, posY: 1, width: 1, height: 3, duration: 2 });
   assertEquals(source.getDistance(new Obstacle(wall)), 0.5);
   assertEquals(source.getDistance(wall), 0.5);
   const getPosition = (object: IWrapGridObject): Vector2 | undefined =>
      object === wall ? [2, 1] : undefined;
   assertEquals(source.getDistance(wall, getPosition), 3);
});

Deno.test('Basic track predicates return false for missing environment tracks', () => {
   const tracks = getBasicTracksForEnvironment('DefaultEnvironment');
   for (
      const predicate of [
         isBasicNoneTrack,
         isBasicLightTrack,
         isBasicToggleTrack,
         isBasicFloatValueTrack,
         isBasicIntValueTrack,
         isBasicBtsTrack,
         isBasicCarTrack,
      ]
   ) {
      assertEquals(predicate(999, tracks), false);
   }
   assertEquals(isBasicLightTrack(0, tracks), true);
   assertEquals(isBasicToggleTrack(0, tracks), false);
});

Deno.test('Unknown environments use generic event labels where available', () => {
   const unknown = 'CustomEnvironment';
   assertEquals(eventTypeRename(0, unknown), 'Accent Lights');
   assertEquals(eventTypeRename(999, unknown), undefined);
   assertEquals(eventTypeRename(0, 'DefaultEnvironment'), 'Under Track X');
});

Deno.test('Nested selector comparisons distinguish null from objects', () => {
   type Entry = { customData: { value: Record<string, string> | null } };
   const withNull: Entry = { customData: { value: null } };
   const withObject: Entry = { customData: { value: {} } };
   const objects = [withNull, withObject];
   assertEquals(where(objects, { include: withNull }), [withNull]);
   assertEquals(where(objects, { include: withObject, exclude: withNull }), [withObject]);
});

Deno.test('Selection reads a proxied array constructor once and respects its result type', () => {
   class Events extends Array<{ time: number }> {}
   for (const constructor of [Array, Events]) {
      const reads: PropertyKey[] = [];
      const objects = new Proxy([{ time: 1 }, { time: 2 }], {
         get(target, key, receiver) {
            if (key === 'length' || key === 'constructor') reads.push(key);
            if (key === 'constructor') return constructor;
            return Reflect.get(target, key, receiver);
         },
         getOwnPropertyDescriptor(target, key) {
            reads.push(key);
            return Reflect.getOwnPropertyDescriptor(target, key);
         },
      });
      const selected = where(objects, { include: { time: 1 } });
      assertEquals(reads, ['length', 'constructor']);
      assert(selected.constructor === constructor);
      assert(selected.length === 1 && selected[0] === objects[0]);
   }
});
