import { assertEquals, NoteColor, NoteDirection, TimeProcessor, wrapper } from './deps.ts';
import { Parity } from '../src/extensions/parity/mod.ts';
import { count, generate } from '../src/extensions/swing/mod.ts';

Deno.test('Swing grouping skips uncolored notes like swing counting', () => {
   const tempo = new TimeProcessor(120);
   const red = wrapper.createColorNote({ time: 0, color: NoteColor.RED });
   const blue = wrapper.createColorNote({ time: 2, color: NoteColor.BLUE });
   const uncolored = wrapper.createColorNote({ time: 1, color: NoteColor.NONE });
   const notes = [red, uncolored, blue];
   const colored = [red, blue];
   assertEquals(generate(notes, tempo), generate(colored, tempo));
   assertEquals(count(notes, 2, tempo), count(colored, 2, tempo));
});

Deno.test('The initial parity scan skips bombs that share a beat with a dot note', () => {
   const dot = wrapper.createColorNote({ posX: 1, direction: NoteDirection.ANY });
   const bomb = wrapper.createBombNote({ posX: 3, posY: 1 });
   const next = wrapper.createColorNote({ time: 1, posX: 1, direction: NoteDirection.DOWN });
   const parity = new Parity([dot], [bomb], NoteColor.RED, 0, 0, 45);
   assertEquals(parity.check([next], []), 'none');
});

Deno.test('Initial parity and rotation use directions from the configured hand', () => {
   const dot = wrapper.createColorNote({ posX: 1, direction: NoteDirection.ANY });
   const next = wrapper.createColorNote({ time: 1, posX: 1, direction: NoteDirection.DOWN });
   for (const direction of [NoteDirection.UP, NoteDirection.LEFT]) {
      const blue = wrapper.createColorNote({ posX: 2, color: NoteColor.BLUE, direction });
      const parity = new Parity([dot, blue], [], NoteColor.RED, 0, 0, 45);
      assertEquals(parity.check([next], []), 'none');
   }
});
