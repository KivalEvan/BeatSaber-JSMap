import { createCircle, drawPolygon, LightMapper } from '../src/extensions/heck/mod.ts';
import { assertEquals, assertThrows, toV2Beatmap, wrapper } from './deps.ts';

Deno.test('LightMapper requires a positive integer step and defaults to one', () => {
   const mapper = new LightMapper('DefaultEnvironment');
   for (const step of [0, -1, 0.5, Infinity]) {
      assertThrows(
         () => mapper.light(0, 0, [{ indexFilter: { type: 'Step and Offset', step } }], [1, 2]),
         RangeError,
         'step',
      );
   }
   mapper.light(0, 0, [{ indexFilter: { type: 'Step and Offset' }, events: [{}] }], [1, 2]);
   const beatmap = wrapper.createBeatmap();
   mapper.process(beatmap);
   assertEquals(beatmap.lightshow.basicEvents.map((event) => event.customData.lightID), [[1, 2]]);
});

Deno.test('LightMapper rejects a pulse interval that stalls later in the span', () => {
   const clone = globalThis.structuredClone;
   let clones = 0;
   // Three advancing pulses use six clones before the fourth hits a rounding tie.
   globalThis.structuredClone = (value) => {
      if (++clones > 6) throw new Error('Pulse expansion did not advance');
      return clone(value);
   };
   try {
      for (const [brightnessDistribution, transition] of [[0, 2], [1, 2], [1, 0]] as const) {
         clones = 0;
         const mapper = new LightMapper('DefaultEnvironment');
         mapper.light(0, 0, [{
            brightnessDistribution,
            events: [
               { time: 2 ** 52 - 2, frequency: 2 },
               { time: 2 ** 52 + 1, transition },
            ],
         }], [1, 2]);
         const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ time: 5 }] } });
         const original = clone(beatmap.lightshow.basicEvents);
         assertThrows(() => mapper.process(beatmap), RangeError, 'Pulse interval');
         assertEquals(beatmap.lightshow.basicEvents, original);
      }
   } finally {
      globalThis.structuredClone = clone;
   }
});

Deno.test('LightMapper preserves normal pulse timing', () => {
   const mapper = new LightMapper('DefaultEnvironment');
   mapper.light(0, 0, [{
      events: [{ time: 0, frequency: 2 }, { time: 1.5, transition: 2 }],
   }], [1]);
   const beatmap = wrapper.createBeatmap();
   mapper.process(beatmap);
   assertEquals(beatmap.lightshow.basicEvents.map((event) => event.time), [
      0,
      0.25,
      0.5,
      0.75,
      1,
      0,
   ]);
});

Deno.test('LightMapper pulses can end at a change in floating-point spacing', () => {
   const start = 2 ** 52 - 1;
   const end = 2 ** 52;
   const mapper = new LightMapper('DefaultEnvironment');
   mapper.light(0, 0, [{
      events: [{ time: start, frequency: 2 }, { time: end, transition: 2 }],
   }], [1]);
   const beatmap = wrapper.createBeatmap();
   mapper.process(beatmap);
   assertEquals(beatmap.lightshow.basicEvents.map((event) => event.time), [
      start,
      start,
      end - 0.5,
      start,
   ]);
});

Deno.test('AnimateTrack checks expansion before mutating the source and preserves repeat timing', () => {
   for (const [repeat, duration, message] of [[-1, 1, 'repeat'], [1, Infinity, 'beats']] as const) {
      const beatmap = wrapper.createBeatmap({
         version: 3,
         difficulty: {
            customData: {
               customEvents: [{ b: 4, t: 'AnimateTrack', d: { track: 'a', repeat, duration } }],
            },
         },
      });
      const original = structuredClone(beatmap);
      assertThrows(() => toV2Beatmap(beatmap), RangeError, message);
      assertEquals(beatmap, original);
   }

   const beatmap = wrapper.createBeatmap({
      version: 3,
      difficulty: {
         customData: {
            customEvents: [
               { b: 4, t: 'AnimateTrack', d: { track: 'a', repeat: 2, duration: 0.5 } },
               { b: 8, t: 'AnimateTrack', d: { track: 'b' } },
            ],
         },
      },
   });
   toV2Beatmap(beatmap);
   assertEquals(beatmap.difficulty.customData._customEvents?.map((event) => event._time), [
      4,
      4.5,
      5,
      8,
   ]);
});

Deno.test('Circle expansion requires an integer count and permits zero points', () => {
   assertThrows(() => createCircle(1, 0.5), RangeError, 'precision');
   assertEquals(createCircle(1, 0), []);
   assertEquals(createCircle(1, 4).length, 4);
});

Deno.test('Polygon expansion requires an integer number of sides', () => {
   assertThrows(() => drawPolygon(1, 3.5), RangeError, 'sides');
   assertEquals(drawPolygon(1, 3).coordinates.length, 3);
});

Deno.test('Chain expansion requires integer slices and preserves zero or one slice', () => {
   assertThrows(
      () => wrapper.createChainLinks(wrapper.createChain({ sliceCount: 2.5 }), {}),
      RangeError,
      'sliceCount',
   );
   assertEquals(wrapper.createChainLinks(wrapper.createChain(), {}), []);
   assertEquals(wrapper.createChainLinks(wrapper.createChain({ sliceCount: 1 }), {}), []);
   assertEquals(wrapper.createChainLinks(wrapper.createChain({ sliceCount: 3 }), {}).length, 2);
});
