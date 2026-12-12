import { fs, path } from '../src/shims/mod.ts';
import { assertEquals, globals, readFromInfo, readFromInfoSync, wrapper } from './deps.ts';

const info = wrapper.createInfo({
   difficulties: [
      { difficulty: 'Easy', filename: 'Easy.dat', lightshowFilename: 'Easy.lightshow.dat' },
      { difficulty: 'Hard', filename: 'Hard.dat', lightshowFilename: 'Hard.lightshow.dat' },
   ],
});

for (const reader of [readFromInfo, readFromInfoSync]) {
   Deno.test(`${reader.name} keeps the initial directory for the entire batch`, async () => {
      const originalDirectory = globals.directory;
      const originalRead = fs.readTextFile;
      const originalReadSync = fs.readTextFileSync;
      const options = reader === readFromInfoSync ? { directory: './explicit-maps' } : undefined;
      const reads: string[] = [];

      function readFile(filename: string): string {
         reads.push(filename);
         if (reads.length === 1) {
            globals.directory = './other-global-maps';
            if (options) options.directory = './other-explicit-maps';
         }
         return filename.endsWith('.lightshow.dat')
            ? '{"version":"4.0.0","basicEvents":[{"b":3}]}'
            : '{"version":"4.1.0"}';
      }

      try {
         globals.directory = './global-maps';
         const directory = path.resolve(options?.directory ?? globals.directory);
         fs.readTextFile = (filename) => Promise.resolve().then(() => readFile(filename));
         fs.readTextFileSync = readFile;

         const entries = await reader(info, options);
         assertEquals(
            reads,
            info.difficulties.flatMap(({ filename, lightshowFilename }) => [
               path.join(directory, filename),
               path.join(directory, lightshowFilename),
            ]),
         );
         assertEquals(
            entries.map(({ beatmap }) => [
               beatmap.lightshowFilename,
               beatmap.lightshow.basicEvents.map(({ time }) => time),
            ]),
            [['Easy.lightshow.dat', [3]], ['Hard.lightshow.dat', [3]]],
         );
      } finally {
         fs.readTextFile = originalRead;
         fs.readTextFileSync = originalReadSync;
         globals.directory = originalDirectory;
      }
   });

   Deno.test(`${reader.name} runs hooks before pairing and transforms the completed beatmap`, async () => {
      const selected = wrapper.createInfo({
         difficulties: [{
            difficulty: 'Easy',
            filename: 'EasyStandard.dat',
            lightshowFilename: 'ExpertPlusStandard.lightshow.dat',
         }],
      });
      const calls: string[] = [];
      const [entry] = await reader(selected, {
         directory: './tests/resources/examples/Angel Voices',
         load: {
            postprocess: [
               (beatmap) => {
                  calls.push('first');
                  assertEquals(beatmap.lightshow.basicEvents.length, 0);
                  return beatmap;
               },
               (beatmap) => {
                  calls.push('second');
                  assertEquals(beatmap.lightshow.basicEvents.length, 0);
                  return beatmap;
               },
               (beatmap) => {
                  calls.push('transform');
                  return {
                     filename: beatmap.filename,
                     lightshowFilename: beatmap.lightshowFilename,
                     basicEventCount: beatmap.lightshow.basicEvents.length,
                  };
               },
            ],
         },
      });

      assertEquals(calls, ['second', 'first', 'transform']);
      assertEquals(entry.beatmap, {
         filename: 'EasyStandard.dat',
         lightshowFilename: 'ExpertPlusStandard.lightshow.dat',
         basicEventCount: 64,
      });
   });
}
