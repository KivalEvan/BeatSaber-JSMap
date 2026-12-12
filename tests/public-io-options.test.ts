import {
   type IReadOptions,
   type IWriteOptions,
   readDifficultyFileSync,
   writeDifficultyFileSync,
} from '../src/mod.ts';
import { fs, path } from '../src/shims/mod.ts';
import { assertEquals } from './deps.ts';

Deno.test('public read and write option types configure difficulty I/O', () => {
   const readOptions: IReadOptions<'difficulty', 4> = {
      directory: './tests/resources/examples/Angel Voices',
   };
   const writeOptions: IWriteOptions<'difficulty', 4> = {
      directory: './output',
      filename: 'Easy.copy.dat',
      format: 2,
   };
   const beatmap = readDifficultyFileSync('EasyStandard.dat', 4, readOptions);
   const originalWrite = fs.writeTextFileSync;
   const originalRename = fs.renameSync;
   let output = '';
   let destination = '';

   try {
      fs.writeTextFileSync = (_filename, data) => output = data;
      fs.renameSync = (_from, to) => destination = to;
      const serialized = writeDifficultyFileSync(beatmap, 4, writeOptions);
      assertEquals(destination, path.resolve('./output/Easy.copy.dat'));
      assertEquals(output, JSON.stringify(serialized, null, 2));
   } finally {
      fs.writeTextFileSync = originalWrite;
      fs.renameSync = originalRename;
   }
});
