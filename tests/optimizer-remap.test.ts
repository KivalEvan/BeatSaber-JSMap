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

Deno.test('v4 difficulty keeps shared NJS indices intact during note deduplication', () => {
   const shared = { b: 4, i: 1 };
   const data = {
      version: '4.1.0',
      colorNotes: [{ b: 2, i: 1 }, shared],
      colorNotesData: [{ x: 1 }, { x: 1 }],
      njsEvents: [shared],
      njsEventData: [{ d: 1 }, { d: 2 }],
   } satisfies v4.IDifficulty;
   const original = structuredClone(data);
   assertThrows(() => v4.optimizeDifficulty(data, deduplicate), Error, 'njsEvents');
   assertEquals(data, original);

   // The same row is safe when only the other note needs a new index.
   data.colorNotesData = [{ x: 1 }, { x: 2 }, { x: 2 }];
   data.colorNotes[0].i = 2;
   v4.optimizeDifficulty(data, deduplicate);
   assert(data.colorNotes[1] === shared && data.njsEvents[0] === shared);
   assertEquals([data.colorNotes[0].i, shared.i], [1, 1]);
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

Deno.test('v3 rejects FX remaps that would overwrite other event data', () => {
   for (const fastMode of [true, false]) {
      const data = v3.serializeDifficulty(wrapper.createBeatmap());
      const list = [1, 2];
      data.vfxEventBoxGroups = [{ t: 1, e: [{ f: {}, l: [1] }, { f: {}, l: list }] }];
      data._fxEventsCollection = { _fl: [{ v: 1 }, { v: 1 }, { v: 2 }] };
      data.basicEventTypesWithKeywords = { d: [{ k: 'test', e: list }] };
      const original = structuredClone(data);
      const optimize = () => v3.optimizeDifficulty(data, { ...deduplicate, fastMode });
      assertThrows(optimize, Error, 'shared FX');
      assertEquals(data, original);

      data.basicEventTypesWithKeywords.d = [];
      data.customData = { extra: { values: list } };
      assertThrows(optimize, Error, 'shared FX');
      assertEquals(list, [1, 2]);
   }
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

Deno.test('v4 difficulty remaps both endpoints of a shared arc', () => {
   const data = v4.serializeDifficulty(wrapper.createBeatmap());
   const arc = { hb: 1, tb: 2, ai: 2, hi: 3, ti: 2 };
   data.arcs = [arc, arc];
   data.arcsData = [{ m: 1 }, { m: 1 }, { m: 2 }];
   data.colorNotesData = [{ x: 0 }, { x: 0 }, { x: 1 }, { x: 2 }];
   const expected = v4.deserializeDifficulty(data);

   v4.optimizeDifficulty(data, deduplicate);

   assert(data.arcs[0] === arc && data.arcs[1] === arc);
   assertEquals([arc.ai, arc.hi, arc.ti], [1, 2, 1]);
   assertEquals(v4.deserializeDifficulty(data), expected);
});

Deno.test('v4 lightshow keeps identity box mappings as conflict evidence', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const box = { f: 2, e: 1 };
   data.eventBoxGroups = [{ t: 2, e: [box] }, { t: 1, e: [box] }];
   data.indexFilters = [{ p: 1 }, { p: 1 }, { p: 2 }];
   data.lightRotationEventBoxes = [{ w: 0 }, { w: 1 }];
   data.lightColorEventBoxes = [{ w: 0 }, { w: 0 }];
   const original = structuredClone(data);

   assertThrows(
      () => v4.optimizeLightshow(data, deduplicate),
      Error,
      'Conflicting remap of shared index "e" in table "lightColorEventBoxes".',
   );
   assertEquals(data, original);
});

Deno.test('v4 lightshow deduplicates rows by canonical own keys and values', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const known = { b: 1, customData: { nested: { left: 1, right: 2 } } };
   const reordered = { customData: { nested: { right: 2, left: 1 } }, b: 1 };
   const extensionKey = '__proto__';
   const extended = { ...known, [extensionKey]: { authored: 1 } };
   const extendedReordered = { [extensionKey]: { authored: 1 }, ...reordered };
   const distinctExtension = { ...known, [extensionKey]: { authored: 2 } };
   const explicitUndefined = { ...known, f: undefined };
   const complete: v4.ILightColorEvent = { ...known, c: 1, e: 0, f: 0, p: 0, sb: 0, sf: 0 };
   const completeReordered: v4.ILightColorEvent = {
      sf: 0,
      sb: 0,
      p: 0,
      f: 0,
      e: 0,
      c: 1,
      ...reordered,
   };
   data.lightColorEvents = [
      known,
      reordered,
      extended,
      extendedReordered,
      distinctExtension,
      explicitUndefined,
      complete,
      completeReordered,
   ];
   const references: { i: number }[] = [];
   for (let i = 0; i < data.lightColorEvents.length; i++) references.push({ i });
   data.eventBoxGroups = [{ t: 1, e: [{ l: references }] }];
   delete data.indexFilters;
   delete data.lightColorEventBoxes;

   v4.optimizeLightshow(data, { ...deduplicate, fastMode: false });

   assertEquals(references, [{ i: 0 }, { i: 0 }, { i: 1 }, { i: 1 }, { i: 2 }, { i: 3 }, { i: 4 }, {
      i: 4,
   }]);
   assertEquals(data.lightColorEvents, [
      known,
      extended,
      distinctExtension,
      explicitUndefined,
      complete,
   ]);
   assert(Object.hasOwn(data.lightColorEvents[1], extensionKey));
});

Deno.test('v4 lightshow deduplicates filters without discarding unknown fields', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const filter = { p: 1, customData: { nested: { left: 1, right: 2 } } };
   const reordered = { customData: { nested: { right: 2, left: 1 } }, p: 1 };
   const extended = { ...filter, extension: { offset: 1 } };
   const extendedReordered = { extension: { offset: 1 }, ...reordered };
   const distinctExtension = { ...filter, extension: { offset: 2 } };
   const boxes = [{ f: 0 }, { f: 1 }, { f: 2 }, { f: 3 }, { f: 4 }];
   data.indexFilters = [filter, reordered, extended, extendedReordered, distinctExtension];
   data.eventBoxGroups = [{ t: 1, e: boxes }];
   delete data.lightColorEventBoxes;

   v4.optimizeLightshow(data, { ...deduplicate, fastMode: false });

   assertEquals(boxes, [{ f: 0 }, { f: 0 }, { f: 1 }, { f: 1 }, { f: 2 }]);
   assertEquals(data.indexFilters, [filter, extended, distinctExtension]);
});

Deno.test('v4 lightshow deduplicates basic events without losing authored data', () => {
   const event = {
      t: 0,
      i: 5,
      f: 0.75,
      customData: { lightID: [1, 3], metadata: { left: 1, right: 2 } },
   };
   const reordered = {
      customData: { metadata: { right: 2, left: 1 }, lightID: [1, 3] },
      f: 0.75,
      i: 5,
      t: 0,
   };
   const reversedLights = { ...event, customData: { ...event.customData, lightID: [3, 1] } };
   const extended = { ...event, extension: { brightness: 1.25 } };
   const references = [{ b: 1 }, { b: 2, i: 1 }, { b: 3, i: 2 }, { b: 4, i: 3 }];
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   data.basicEvents = references;
   data.basicEventsData = [event, reordered, reversedLights, extended];

   v4.optimizeLightshow(data, { ...deduplicate, fastMode: false });

   assertEquals(references, [{ b: 1 }, { b: 2, i: 0 }, { b: 3, i: 1 }, { b: 4, i: 2 }]);
   assertEquals(data.basicEventsData, [event, reversedLights, extended]);
});

Deno.test('v4 lightshow remaps only present filter entries in NONE groups', () => {
   const data = v4.serializeLightshow(wrapper.createBeatmap());
   const boxes = [{ e: 99, f: 2 }, { e: 99, f: 99 }, { e: 99 }];
   data.eventBoxGroups = [{ t: 0, e: boxes }];
   data.indexFilters = [{ p: 1 }, { p: 1 }, { p: 2 }];

   v4.optimizeLightshow(data, { ...deduplicate, fastMode: false });

   assertEquals(boxes, [{ e: 99, f: 1 }, { e: 99, f: 99 }, { e: 99 }]);
   assert(!Object.hasOwn(boxes[2], 'f'));
   assertEquals(data.indexFilters, [{ p: 1 }, { p: 2 }]);
});
