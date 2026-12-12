import {
   assert,
   assertEquals,
   assertThrows,
   deepCopy,
   loadDifficulty,
   loadLightshow,
   saveDifficulty,
   saveLightshow,
   type v2,
   type v3,
   v4,
   wrapper,
} from './deps.ts';

Deno.test('JSON copies preserve __proto__ as an own data property', () => {
   const data = JSON.parse('{"__proto__":{"custom":1},"nested":{"__proto__":{"custom":2}}}');
   const copied = deepCopy(data);
   const copiedCustomData = wrapper.createColorNote({ customData: data }).customData;
   for (const result of [copied, copiedCustomData]) {
      assert(result !== data);
      assert(result.nested !== data.nested);
      assertEquals(JSON.stringify(result), JSON.stringify(data));
      for (const record of [result, result.nested]) {
         assert(Object.getPrototypeOf(record) === Object.prototype);
         assert(Object.getOwnPropertyDescriptor(record, '__proto__')?.enumerable);
      }
   }
   const transferred = wrapper.createColorNote({ customData: data }, {
      customDataOwnership: 'transfer',
   });
   assert(transferred.customData === data);
});

Deno.test('Compacting schema rows preserves unknown JSON keys', () => {
   const difficulty = v4.serializeDifficulty(wrapper.createBeatmap());
   const row = JSON.parse('{"x":2,"__proto__":{"custom":true}}');
   difficulty.colorNotesData = [row];
   v4.optimizeDifficulty(difficulty, { fastMode: true });
   assertEquals(JSON.stringify(difficulty.colorNotesData[0]), JSON.stringify(row));
});

Deno.test('v2 save preserves legacy track and point names while trimming metadata', () => {
   const name = ' pulse ';
   const track = ' lane ';
   const eventData = { _track: [track], _position: name, description: ' text ' };
   const source: v2.IDifficulty = {
      _version: '2.6.0',
      _notes: [{ _customData: { _track: track, _animation: { _position: name } } }],
      _customData: {
         _pointDefinitions: [{ _name: name, _points: [0, 0, 0] }],
         _customEvents: [{
            _time: 0,
            _type: 'AnimateTrack',
            _data: eventData,
         }],
      },
   };
   const saved = saveDifficulty(loadDifficulty(source, 2), 2);
   assertEquals(saved._notes?.[0]._customData, source._notes?.[0]._customData);
   assertEquals(saved._customData?._pointDefinitions, source._customData?._pointDefinitions);
   const expectedEvent = {
      _time: 0,
      _type: 'AnimateTrack' as const,
      _data: { ...eventData, description: 'text' },
   };
   assertEquals(saved._customData?._customEvents, [expectedEvent]);
});

Deno.test('modern saves preserve identifiers in object animations and custom events', () => {
   const point = ' fade ';
   const track = ' lane ';
   const parent = ' stage ';
   const material = ' canvas ';
   const eventData = { track, dissolve: point, description: ' caption ' };
   const customData: NonNullable<v3.IDifficulty['customData']> = {
      pointDefinitions: { [point]: [0] },
      materials: { [material]: { shader: 'Standard', track } },
      environment: [{ geometry: { type: 'Cube', material }, track }],
      fakeColorNotes: [{ customData: { track, animation: { dissolve: point } } }],
      customEvents: [
         { b: 0, t: 'AssignTrackParent', d: { childrenTracks: [track], parentTrack: parent } },
         { b: 1, t: 'AnimateTrack', d: eventData },
         {
            b: 2,
            t: 'AnimateComponent',
            d: { track, duration: 1, BloomFogEnvironment: { attenuation: point } },
         },
      ],
      metadata: { track: ' normal text ', position: ' value ' },
   };
   const noteData = { track: [track], animation: { dissolve: point } };
   const source: v3.IDifficulty = {
      version: '3.3.0',
      colorNotes: [{ customData: noteData }],
      customData,
   };
   const expected = {
      ...customData,
      customEvents: customData.customEvents!.map((event) =>
         event.t === 'AnimateTrack'
            ? { ...event, d: { ...event.d, description: 'caption' } }
            : event
      ),
      metadata: { track: 'normal text', position: 'value' },
   };
   const difficulty = saveDifficulty(loadDifficulty(source, 3), 3);
   assertEquals(difficulty.colorNotes?.[0].customData, noteData);
   assertEquals(difficulty.customData, expected);

   const lightshow = saveLightshow(loadLightshow({ version: '4.0.0', customData }, 4), 4);
   assertEquals(lightshow.customData, expected);
});

Deno.test('optimized saves handle absent and populated event custom data together', () => {
   const source: v3.IDifficulty = {
      version: '3.3.0',
      basicBeatmapEvents: [
         { b: 1 },
         { b: 2, customData: { track: ' lane ', description: ' text ' } },
      ],
   };

   const saved = saveDifficulty(loadDifficulty(source, 3), 3);

   assertEquals(saved.basicBeatmapEvents?.[0].customData, undefined);
   assertEquals(saved.basicBeatmapEvents?.[1].customData, {
      track: ' lane ',
      description: 'text',
   });
});

Deno.test('Vivify chain element prefab assignments preserve authored track names', () => {
   const event: v3.ICustomEventAssignObjectPrefab = {
      b: 4,
      t: 'AssignObjectPrefab',
      d: { burstSliderElements: { track: ' chain links ', asset: 'assets/link.prefab' } },
   };
   const legacy: v3.ICustomEventAssignObjectPrefab = {
      ...event,
      d: { burstSlidersElement: event.d.burstSliderElements },
   };
   const source: v3.IDifficulty = {
      version: '3.3.0',
      customData: { customEvents: [event, legacy] },
   };

   const saved = saveDifficulty(loadDifficulty(source, 3), 3);

   assertEquals(saved.customData?.customEvents, [event, legacy]);
});

Deno.test('Optimized saves preserve Noodle coordinate axes that fall back to the grid', () => {
   const legacy = {
      _version: '2.6.0',
      _notes: [{ _lineIndex: 3, _customData: { _position: [null, 1.5] } }],
   };
   const modern = {
      version: '3.3.0',
      sliders: [{
         y: 2,
         tx: 3,
         customData: { coordinates: [0.5], tailCoordinates: [null, 1.5] },
      }],
      customData: { fakeColorNotes: [{ x: 2, customData: { coordinates: [undefined, 1] } }] },
   };

   const savedV2 = saveDifficulty(loadDifficulty(legacy, 2), 2);
   const savedV3 = saveDifficulty(loadDifficulty(modern, 3), 3, {
      optimize: { stringTrim: false },
   });

   assertEquals(savedV2._notes?.[0]._customData?._position, [null, 1.5]);
   assertEquals<Record<string, unknown> | undefined>(
      savedV3.sliders?.[0].customData,
      modern.sliders[0].customData,
   );
   assertEquals(savedV3.customData?.fakeColorNotes?.[0].customData?.coordinates, [null, 1]);
});

Deno.test('Coordinate fallback rules are limited to recognized custom data fields', () => {
   const source: v3.IDifficulty = {
      version: '3.3.0',
      customData: { metadata: { coordinates: [null, 1] } },
   };

   assertThrows(() => saveDifficulty(loadDifficulty(source, 3), 3), Error, 'null value');
});
