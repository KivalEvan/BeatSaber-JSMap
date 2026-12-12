import { removeTrack } from '../src/extensions/heck/mod.ts';
import { assert, assertEquals, ColorNote } from './deps.ts';

Deno.test('Removing a missing track leaves unrelated assignments in place', () => {
   const note = new ColorNote();
   const tracks = ['left', 'flash', 'right'];
   note.customData.track = tracks;
   assert(removeTrack(note, ['missing', 'flash', 'missing']) === note);
   assertEquals(note.customData.track, ['left', 'right']);
   assertEquals(tracks, ['left', 'right']);
});

Deno.test('Removing tracks handles a single assignment and a shared removal list', () => {
   const note = new ColorNote({ customData: { track: 'flash' } });
   removeTrack(note, ['missing', 'flash']);
   assertEquals(note.customData.track, undefined);
   const tracks = ['left', 'right'];
   note.customData.track = tracks;
   removeTrack(note, tracks);
   assertEquals(note.customData.track, undefined);
   assertEquals(tracks, []);
});

Deno.test('Batch track removal reads the original list for every object', () => {
   const first = new ColorNote();
   const second = new ColorNote({ customData: { track: ['flash', 'stage'] } });
   const names = ['flash'];
   first.customData.track = names;
   removeTrack([first, second], names);
   assertEquals(first.customData.track, undefined);
   assertEquals(second.customData.track, ['stage']);
});
