import { assert, assertEquals, assertThrows, v3, v4, wrapper } from './deps.ts';

const deduplicate = { deduplicate: true };

Deno.test('v4 difficulty rejects an invalid index before changing other references', () => {
   // Cover both a shrinking table and an identity remap.
   for (let secondX = 1; secondX <= 2; secondX++) {
      const data = v4.serializeDifficulty(wrapper.createBeatmap());
      const table = [{ x: 1 }, { x: secondX }];
      data.colorNotes = [{ b: 1, i: 1 }, { b: 2, i: 99 }];
      data.colorNotesData = table;
      const original = structuredClone(data);
      assertThrows(() => v4.optimizeDifficulty(data, deduplicate), Error, 'colorNotesData');
      assertEquals(data, original);
      assert(data.colorNotesData === table);
      v4.optimizeDifficulty(data, { deduplicate: false });
      assertEquals(data.colorNotes[1].i, 99);
   }
});

Deno.test('v4 difficulty remaps a shared row once and preserves omitted references', () => {
   const data = v4.serializeDifficulty(wrapper.createBeatmap());
   const shared = { b: 1, i: 3 };
   data.colorNotes = [shared, shared, { b: 3 }];
   data.colorNotesData = [{ x: 1 }, { x: 1 }, { x: 2 }, { x: 3 }];
   data.bombNotes = [{ b: 4 }];
   delete data.bombNotesData;
   delete data.obstacles;
   const expected = v4.deserializeDifficulty(data);

   const options = { ...deduplicate, purgeZeros: true, floatTrim: 8 };
   v4.optimizeDifficulty(data, options);
   v4.optimizeDifficulty(data, options);
   assert(data.colorNotes[0] === shared && data.colorNotes[1] === shared);
   assert(!Object.hasOwn(data.colorNotes[2], 'i'));
   assert(!Object.hasOwn(data, 'bombNotesData'));
   assertEquals(v4.deserializeDifficulty(data), expected);
});

Deno.test('v4 lightshow rejects conflicting remaps of a shared event reference', () => {
   for (let rotationFirst = 0; rotationFirst < 2; rotationFirst++) {
      const data = v4.serializeLightshow(wrapper.createBeatmap());
      const event = { b: 1, i: 1 };
      const color = { t: 1 as const, e: [{ l: [event] }] };
      const rotation = { t: 2 as const, e: [{ l: [event] }] };
      data.eventBoxGroups = rotationFirst ? [rotation, color] : [color, rotation];
      delete data.indexFilters;
      delete data.lightColorEventBoxes;
      delete data.lightRotationEventBoxes;
      data.lightColorEvents = [{ c: 0 }, { c: 0 }];
      data.lightRotationEvents = [{ r: 0 }, { r: 90 }];
      const original = structuredClone(data);

      const table = rotationFirst ? 'lightColorEvents' : 'lightRotationEvents';
      assertThrows(() => v4.optimizeLightshow(data, deduplicate), Error, table);
      assertEquals(data, original);
   }
});

Deno.test('v4 lightshow retains a shared event reference when neither table shrinks', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const event = { b: 1, i: 1 };
   const color = { t: 1 as const, e: [{ l: [event] }] };
   const rotation = { t: 2 as const, e: [{ l: [event] }] };
   data.eventBoxGroups = [color, rotation];
   delete data.indexFilters;
   delete data.lightColorEventBoxes;
   delete data.lightRotationEventBoxes;
   data.lightColorEvents = [{ c: 1 }, { c: 2 }];
   data.lightRotationEvents = [{ r: 15 }, { r: 30 }];
   const expected = v4.deserializeLightshow(data);

   v4.optimizeLightshow(data, deduplicate);

   assert(data.eventBoxGroups[0].e![0].l![0] === event);
   assert(data.eventBoxGroups[1].e![0].l![0] === event);
   assertEquals(v4.deserializeLightshow(data), expected);
});

Deno.test('v4 lightshow remaps both indices of a shared event box', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const box = { f: 3, e: 2, l: [{ b: 1 }] };
   data.eventBoxGroups = [{ t: 1, e: [box] }, { t: 1, e: [box] }];
   data.indexFilters = [{ p: 1 }, { p: 1 }, { p: 2 }, { p: 3 }];
   data.lightColorEventBoxes = [{ w: 0 }, { w: 0 }, { w: 1 }];
   data.lightColorEvents = [{ c: 1 }];
   const expected = v4.deserializeLightshow(data);

   v4.optimizeLightshow(data, deduplicate);

   assert(data.eventBoxGroups[0].e![0] === box && data.eventBoxGroups[1].e![0] === box);
   assertEquals([box.f, box.e], [2, 1]);
   assertEquals(v4.deserializeLightshow(data), expected);
});

Deno.test('v4 lightshow preserves omitted defaults and opaque NONE group indices', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   data.eventBoxGroups = [{ t: 1, e: [{ l: [{ b: 1 }] }] }, { t: 0, e: [{ e: 99, f: 99 }] }];
   delete data.indexFilters;
   delete data.lightColorEventBoxes;
   delete data.lightColorEvents;
   const expected = v4.deserializeLightshow(data);

   const options = { ...deduplicate, purgeZeros: true, floatTrim: 8 };
   v4.optimizeLightshow(data, options);
   v4.optimizeLightshow(data, options);
   assertEquals(data.eventBoxGroups[1].e, [{ e: 99, f: 99 }]);
   assertEquals(v4.deserializeLightshow(data), expected);
});

Deno.test('v3 difficulty keeps shared FX lists and rejects dangling FX indices', () => {
   const data = v3.serializeDifficulty(wrapper.createBeatmap());
   const list = [0, 3];
   delete list[0];
   const invalid = [99];
   const first = { f: {}, l: list };
   const second = { f: {}, l: list };
   data.vfxEventBoxGroups = [{ e: [first, second, { f: {}, l: invalid }] }];
   data._fxEventsCollection = { _fl: [{ v: 1 }, { v: 1 }, { v: 2 }, { v: 3 }], _il: [] };
   const original = structuredClone(data);
   assertThrows(() => v3.optimizeDifficulty(data, deduplicate), Error, '_fxEventsCollection._fl');
   assertEquals(data, original);

   invalid[0] = 0;
   const expected = v3.deserializeDifficulty(data);
   v3.optimizeDifficulty(data, deduplicate);
   v3.optimizeDifficulty(data, deduplicate);
   assert(data.vfxEventBoxGroups[0].e![0].l === data.vfxEventBoxGroups[0].e![1].l);
   assert(!Object.hasOwn(list, 0));
   assertEquals(list[1], 2);
   assertEquals(v3.deserializeDifficulty(data), expected);
});

Deno.test('v4 rejects a remap that would overwrite a shared event field', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const box = { f: 1, e: 0 as const, l: [{ i: 0 }] };
   data.eventBoxGroups = [{ t: 1, e: [box] }];
   data.indexFilters = [{ p: 1 }, { p: 1 }];
   data.lightColorEventBoxes = [{ w: 0 }];
   data.lightColorEvents = [box];
   const original = structuredClone(data);

   assertThrows(() => v4.optimizeLightshow(data, deduplicate), Error, 'lightColorEvents');
   assertEquals(data, original);
});
