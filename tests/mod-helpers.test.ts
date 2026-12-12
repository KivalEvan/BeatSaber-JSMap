import { EnvironmentBlock, gradientNjs, setColorGradient } from '../src/extensions/heck/mod.ts';
import {
   assertEquals,
   ColorNote,
   getNoodleExtensionsPositionV2,
   getNoodleExtensionsPositionV3,
   getNoodleExtensionsTailPositionV3,
   loadDifficulty,
   mirrorNoodleExtensionsV2,
   mirrorNoodleExtensionsV3,
} from './deps.ts';

Deno.test('Noodle mirroring preserves axes supplied by the grid', () => {
   const legacy = loadDifficulty({
      _version: '2.6.0',
      _notes: [{ _type: 0, _customData: { _position: [null, 2] } }],
   }, 2).difficulty.colorNotes[0];
   const modern = loadDifficulty({
      version: '3.3.0',
      sliders: [{ customData: { coordinates: [1], tailCoordinates: [null, 0] } }],
   }, 3).difficulty.arcs[0];

   mirrorNoodleExtensionsV2(legacy);
   mirrorNoodleExtensionsV3(modern);

   assertEquals(legacy.customData._position, [null, 2]);
   assertEquals(modern.customData.coordinates, [-2]);
   assertEquals(modern.customData.tailCoordinates, [null, 0]);
   assertEquals(getNoodleExtensionsPositionV2(legacy), null);
   assertEquals(getNoodleExtensionsPositionV3(modern), null);
   assertEquals(getNoodleExtensionsTailPositionV3(modern), null);
});

Deno.test('A block with only a light type override keeps its generated light ID', () => {
   const block = EnvironmentBlock.create({
      id: 'GlowLine',
      lookupMethod: 'Exact',
      components: { ILightWithId: { type: 0, lightID: 9 } },
   }, [0, 0, 0]);
   const initialIndex = EnvironmentBlock.index;
   try {
      const generated = block.place({ type: 2 });
      const explicit = block.place({ type: 2, id: 0 });
      assertEquals(generated.components?.ILightWithId, {
         type: 2,
         lightID: EnvironmentBlock.startLightID + initialIndex,
      });
      assertEquals(explicit.components?.ILightWithId, { type: 2, lightID: 0 });
      assertEquals(block.data.components?.ILightWithId, { type: 0, lightID: 9 });
   } finally {
      EnvironmentBlock.index = initialIndex;
   }
});

Deno.test('Color gradients use the full beat range without sorting input', () => {
   const notes = [8, 4, 12, 10].map((time) => new ColorNote({ time }));
   setColorGradient(notes, {
      offsetStart: -4,
      offsetEnd: 4,
      colorStart: [0, 0.5, 1],
      colorEnd: [1, 0.5, 0],
   });
   assertEquals(notes.map((note) => note.time), [8, 4, 12, 10]);
   assertEquals(notes.map((note) => note.customData.color), [
      [0.5, 0.5, 0.5],
      [0.25, 0.5, 0.75],
      [0.75, 0.5, 0.25],
      [0.625, 0.5, 0.375],
   ]);
});

Deno.test('NJS gradients use the full beat range without sorting input', () => {
   const notes = [6, 2, 10, 4].map((time) =>
      new ColorNote({
         time,
         customData: { noteJumpStartBeatOffset: -0.5 },
      })
   );
   gradientNjs(notes, { timeProc: 120, njsStart: 10, njsEnd: 18 });
   assertEquals(notes.map((note) => note.time), [6, 2, 10, 4]);
   assertEquals(notes.map((note) => note.customData.noteJumpMovementSpeed), [14, 10, 18, 12]);
   assertEquals(notes.map((note) => note.customData.noteJumpStartBeatOffset), [
      -0.5,
      -0.5,
      -0.5,
      -0.5,
   ]);
});
