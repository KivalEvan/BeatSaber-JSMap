import {
   assertEquals,
   assertExists,
   loadDifficulty,
   readDifficultyFile,
   readDifficultyFileSync,
   readFromInfo,
   readFromInfoSync,
   readInfoFile,
   readInfoFileSync,
   saveDifficulty,
   saveInfo,
   type v2,
   wrapper,
} from './deps.ts';

Deno.test('Implicitly load and save V2 beatmap', async (t) => {
   let info: wrapper.IWrapInfo;
   await t.step('Able to correctly load V2 info', async () => {
      info = await readInfoFile('Info.dat', 2, {
         directory: './tests/resources/examples/werewolf howls/',
         load: { forceConvert: false },
      });
      assertEquals(info.version, 2);
   });

   let beatmapList: Awaited<ReturnType<typeof readFromInfo>>;
   await t.step('Able to correctly load V2 beatmap within info', async () => {
      beatmapList = await readFromInfo(info, {
         directory: './tests/resources/examples/werewolf howls/',
         load: { forceConvert: false },
      });
      for (const bl of beatmapList) {
         assertEquals(bl.beatmap.version, 2);
      }
   });

   await t.step('Able to save as V2 beatmap schema', () => {
      const sample = beatmapList.find((entry) => entry.info.filename === 'ExpertPlusStandard.dat');
      assertExists(sample);
      for (const entry of beatmapList) {
         const saved = saveDifficulty(entry.beatmap, 2);
         assertEquals(saved._version, '2.6.0');
         if (entry === sample) assertEquals(saveDifficulty(entry.beatmap, 2), saved);
      }

      assertEquals(saveInfo(info, 2)._version, '2.1.0');
   });
});

Deno.test('Load V3 beatmap implicitly', async (t) => {
   let info: wrapper.IWrapInfo;
   await t.step('Able to correctly load V2 info', () => {
      info = readInfoFileSync('Info.dat', 2, {
         directory: "./tests/resources/examples/I Bet You'll Forget That Even If You Noticed That/",
         load: { forceConvert: false },
      });
      assertEquals(info.version, 2);
   });

   let beatmapList: ReturnType<typeof readFromInfoSync>;
   await t.step('Able to correctly load V3 beatmap within info', () => {
      beatmapList = readFromInfoSync(info, {
         directory: "./tests/resources/examples/I Bet You'll Forget That Even If You Noticed That/",
      });
      for (const bl of beatmapList) {
         assertEquals(bl.beatmap.version, 3);
      }
   });

   await t.step('Able to save as V3 beatmap schema', () => {
      const sample = beatmapList.find((entry) => entry.info.filename === 'ExpertPlusStandard.dat');
      assertExists(sample);
      for (const entry of beatmapList) {
         const saved = saveDifficulty(entry.beatmap, 3);
         assertEquals(saved.version, '3.3.0');
         if (entry === sample) assertEquals(saveDifficulty(entry.beatmap, 3), saved);
      }

      assertEquals(saveInfo(info, 2)._version, '2.1.0');
   });
});

Deno.test('Load mixed beatmap implicitly', async (t) => {
   let info;
   await t.step('Able to correctly load V2 info', () => {
      info = readInfoFileSync('Info.dat', 2, {
         directory: './tests/resources/examples/JOURNEY/',
         load: { forceConvert: false },
      });
      assertEquals(info.version, 2);
   });

   let beatmapList;
   await t.step('Able to correctly load mixed beatmap within info', () => {
      beatmapList = readFromInfoSync(info!, {
         directory: './tests/resources/examples/JOURNEY/',
      });
      for (const bl of beatmapList) {
         if (bl.info.characteristic === 'OneSaber') {
            assertEquals(bl.beatmap.version, 3);
         } else {
            assertEquals(bl.beatmap.version, 2);
         }
      }
   });
});

Deno.test('Load beatmap version explicitly and convert to V3', async (t) => {
   let info: wrapper.IWrapInfo;
   await t.step('Able to correctly load V2 info', async () => {
      info = await readInfoFile('Info.dat', 2, {
         directory: './tests/resources/examples/werewolf howls/',
      });
   });

   await t.step('Able to correctly load V2 beatmap and convert to V3', () => {
      info.difficulties.forEach((d) => {
         const beatmap = readDifficultyFileSync(d.filename, 3, {
            directory: './tests/resources/examples/werewolf howls/',
         });
         assertEquals(beatmap.version, 3);
      });
   });
});

Deno.test('Load beatmap version explicitly and convert to V2', async (t) => {
   let info: wrapper.IWrapInfo;
   await t.step('Able to correctly load V2 info', async () => {
      info = await readInfoFile('Info.dat', 2, {
         directory: "./tests/resources/examples/I Bet You'll Forget That Even If You Noticed That/",
      });
      assertEquals(info.version, 2);
   });

   await t.step(
      'Able to correctly load V3 beatmap and convert to V2',
      async () => {
         for (const d of info.difficulties) {
            const beatmap = await readDifficultyFile(d.filename, 2, {
               directory:
                  "./tests/resources/examples/I Bet You'll Forget That Even If You Noticed That/",
            });
            assertEquals(beatmap.version, 2, d.filename);
         }
      },
   );
});

Deno.test('using custom wrappers', () => {
   const data: v2.IDifficulty = {
      _version: '2.6.0',
      _notes: [{}],
      _sliders: [],
      _obstacles: [],
      _events: [],
      _waypoints: [],
      _specialEventsKeywordFilters: { _keywords: [] },
   };
   const beatmap = loadDifficulty(data, {
      postprocess: [
         (x) => {
            return {
               version: x.version,
               foo: x.difficulty.colorNotes.map((x) => ({ t: x.time })),
            };
         },
      ],
   });
   const difficulty = saveDifficulty(beatmap, {
      preprocess: [
         (x) => {
            return wrapper.createBeatmap({
               version: x.version,
               difficulty: {
                  colorNotes: x.foo.map((x) => wrapper.createColorNote({ time: x.t })),
               },
            });
         },
      ],
   });
   assertEquals(data, difficulty);
});
