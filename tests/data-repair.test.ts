import {
   assertEquals,
   assertThrows,
   fixFloat,
   fixInt,
   loadDifficulty,
   patchBeatmap,
   patchInfo,
   type v3,
   wrapper,
} from './deps.ts';

Deno.test('Info repair checks each difficulty index against its own table', () => {
   const info = wrapper.createInfo({
      version: 4,
      environmentNames: ['DefaultEnvironment', 'OriginsEnvironment', 'TheRollingStonesEnvironment'],
      colorSchemes: [{ name: 'Default' }, { name: 'Alternate' }],
      difficulties: [
         { difficulty: 'Easy', environmentId: 2, colorSchemeId: -1 },
         { difficulty: 'Hard', environmentId: 8, colorSchemeId: 8 },
      ],
   });

   patchInfo(info);

   assertEquals(info.difficulties.map((d) => d.environmentId), [2, 2]);
   assertEquals(info.difficulties.map((d) => d.colorSchemeId), [-1, 1]);
});

Deno.test('Info repair keeps legacy defaults when the indexed tables are empty', () => {
   const info = wrapper.createInfo({
      version: 2,
      environmentBase: { normal: 'OriginsEnvironment' },
      difficulties: [{ colorSchemeId: 3, environmentId: 4 }],
   });

   patchInfo(info);

   assertEquals(info.difficulties[0].colorSchemeId, -1);
   assertEquals(info.difficulties[0].environmentId, 0);
   assertEquals(info.environmentBase.normal, 'OriginsEnvironment');
});

Deno.test('Beatmap repair applies defaults to omitted fake note fields', () => {
   const map = loadDifficulty({
      version: '3.3.0',
      customData: { fakeColorNotes: [{ b: 112, x: 10, y: 0, d: 4 }] },
   }, 3);

   patchBeatmap(map);

   assertEquals(map.difficulty.customData.fakeColorNotes, [
      { b: 112, x: 10, y: 0, c: 0, d: 4, a: 0 },
   ]);
});

Deno.test('Beatmap repair preserves independent fake, interaction, link, and track fields', () => {
   const legacyData = { _fake: true, _interactable: false };
   const currentData = { link: 'linked notes', track: 'movement' };
   const legacy = wrapper.createBeatmap({
      version: 2,
      difficulty: { colorNotes: [{ customData: legacyData }] },
   });
   const current = wrapper.createBeatmap({
      version: 3,
      difficulty: { colorNotes: [{ customData: currentData }] },
   });

   patchBeatmap(legacy);
   patchBeatmap(current);

   assertEquals(legacy.difficulty.colorNotes[0].customData, legacyData);
   assertEquals(current.difficulty.colorNotes[0].customData, currentData);
});

Deno.test('Beatmap repair keeps animation vectors, color keyframes and base references', () => {
   const animation: v3.IAnimation['animation'] = {
      scale: [0.5, 0.5, 0.5],
      dissolve: [0.5, [2, 'opMul', [1, 'opAdd']]],
      localRotation: ['baseHeadRotation', [1, 1, 1, 'opMul', [0, 1, 0, 'opAdd']]],
      offsetPosition: [[0, 0, -1, 0.25, 'splineCatmullRom', 'easeOutQuad']],
      color: [
         [0.4, 0.4, 0.4, 1, 0.2],
         ['baseNote0Color', 0.5, 'easeOutSine'],
         [0.2, 0.3, 0.6, 0.8, 1, 'easeInQuad', 'lerpHSV'],
      ],
   };
   const map = loadDifficulty({
      version: '3.3.0',
      colorNotes: [{ customData: { animation: structuredClone(animation) } }],
   }, 3);

   patchBeatmap(map);

   assertEquals(map.difficulty.colorNotes[0].customData.animation, animation);
});

Deno.test('Beatmap repair reads easing immediately after scalar keyframe time', () => {
   const map = loadDifficulty({
      _version: '2.6.0',
      _notes: [{
         _type: 0,
         _customData: {
            _animation: { _dissolve: [[0, 0], [1, 0.5, 'easeInQuad'], [0, 1, 'EaseOutExpo']] },
         },
      }],
   }, 2);

   patchBeatmap(map);

   assertEquals(map.difficulty.colorNotes[0].customData._animation?._dissolve, [
      [0, 0],
      [1, 0.5, 'easeInQuad'],
      [0, 1, 'easeOutExpo'],
   ]);
});

Deno.test('Beatmap repair preserves Noodle position fallbacks', () => {
   const map = loadDifficulty({
      version: '3.3.0',
      sliders: [{ customData: { coordinates: [1], tailCoordinates: [null, 2] } }],
      colorNotes: [{ customData: { _position: [null, 0] } }],
   }, 3);

   patchBeatmap(map);

   assertEquals<Record<string, unknown>>(map.difficulty.arcs[0].customData, {
      coordinates: [1],
      tailCoordinates: [null, 2],
   });
   assertEquals<Record<string, unknown>>(map.difficulty.colorNotes[0].customData, {
      _position: [null, 0],
   });
});

Deno.test('Beatmap repair preserves Chroma ring name filters in v2 and v3', () => {
   const legacy = loadDifficulty({
      _version: '2.6.0',
      _events: [{ _type: 8, _customData: { _nameFilter: 'Big Ring' } }],
   }, 2);
   const current = loadDifficulty({
      version: '3.3.0',
      basicBeatmapEvents: [{ et: 8, customData: { nameFilter: 'Small Ring' } }],
   }, 3);

   patchBeatmap(legacy);
   patchBeatmap(current);

   assertEquals(legacy.lightshow.basicEvents[0].customData._nameFilter, 'Big Ring');
   assertEquals(current.lightshow.basicEvents[0].customData.nameFilter, 'Small Ring');
});

Deno.test('Beatmap repair returns sorted unique light IDs after normalization', () => {
   const legacy = wrapper.createBeatmap({
      version: 2,
      lightshow: { basicEvents: [{ customData: JSON.parse('{"_lightID":[4,2,"9",4.2,1]}') }] },
   });
   const current = wrapper.createBeatmap({
      version: 3,
      lightshow: { basicEvents: [{ customData: JSON.parse('{"lightID":[4,2,"4",null,1]}') }] },
   });

   patchBeatmap(legacy);
   patchBeatmap(current);

   assertEquals(legacy.lightshow.basicEvents[0].customData._lightID, [1, 2, 4]);
   assertEquals(current.lightshow.basicEvents[0].customData.lightID, [1, 2, 4]);
});

Deno.test('Integer repair applies the same range rules to strings and numbers', () => {
   for (const value of [7, '7']) {
      assertEquals(fixInt(value, 0, [0, 1]), 0);
      assertEquals(fixInt(value, [0, 1], [0, 1]), 1);
   }
   assertEquals(fixInt('2.8'), 2);
   assertEquals(fixInt(2.8), 3);
});

Deno.test('Numeric repair uses explicit defaults for nonfinite input and otherwise rejects it', () => {
   for (const value of [Infinity, -Infinity, NaN, 'Infinity']) {
      assertEquals(fixInt(value, 2), 2);
      assertEquals(fixFloat(value, 0.5, 0, 1), 0.5);
      assertThrows(() => fixInt(value), TypeError);
      assertThrows(() => fixFloat(value), TypeError);
   }
   assertEquals(fixFloat('1.5 seconds', 0.5, 0, 1), 1);
   assertEquals(fixFloat(1.5, 0.5, 0, 1), 1);
});
