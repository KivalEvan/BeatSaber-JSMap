import { EPSILON } from '../../constants.ts';
import { assertAlmostEquals, assertEquals, NoteJumpSpeed } from '../../deps.ts';

const defaults = { bpm: 120, value: 10, offset: 0, hjd: 2, jd: 20, reactionTime: 1 };
const faster = { ...defaults, value: 16, jd: 32 };
const shorter = { ...faster, offset: -1, hjd: 1, jd: 16, reactionTime: 0.5 };

function jumpSettings({ bpm, value, offset, hjd, jd, reactionTime }: NoteJumpSpeed) {
   return { bpm, value, offset, hjd, jd, reactionTime };
}

Deno.test('NJS constructor and factory', () => {
   for (const njs of [new NoteJumpSpeed(120), NoteJumpSpeed.create(120)]) {
      assertEquals(jumpSettings(njs), defaults);
   }
   for (const njs of [new NoteJumpSpeed(120, 16), NoteJumpSpeed.create(120, 16)]) {
      assertEquals(jumpSettings(njs), faster);
   }
   for (const njs of [new NoteJumpSpeed(120, 16, -1), NoteJumpSpeed.create(120, 16, -1)]) {
      assertEquals(jumpSettings(njs), shorter);
   }
});

Deno.test('NJS getter/setter', () => {
   const njs = NoteJumpSpeed.create(120);
   assertEquals(jumpSettings(njs), defaults);
   njs.value = 16;
   assertEquals(jumpSettings(njs), faster);
   njs.offset = -1;
   assertEquals(jumpSettings(njs), shorter);
});

Deno.test('NJS calculate HJD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcHjd(), 1, EPSILON);
   assertAlmostEquals(njs.calcHjd(-1), 1, EPSILON);
   assertAlmostEquals(njs.calcHjd(0), 2, EPSILON);
   assertAlmostEquals(njs.calcHjd(1), 3, EPSILON);
});

Deno.test('NJS calculate HJD from JD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcHjdFromJd(), 1, EPSILON);
   assertAlmostEquals(njs.calcHjdFromJd(18), 1.125, EPSILON);
   assertAlmostEquals(njs.calcHjdFromJd(32), 2, EPSILON);
   assertAlmostEquals(njs.calcHjdFromJd(24), 1.5, EPSILON);
});

Deno.test('NJS calculate HJD from Reaction Time', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcHjdFromRt(), 1, EPSILON);
});

Deno.test('NJS calculate JD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcJd(), 16, EPSILON);
   assertAlmostEquals(njs.calcJd(1), 16, EPSILON);
   assertAlmostEquals(njs.calcJd(2), 32, EPSILON);
   assertAlmostEquals(njs.calcJd(3), 48, EPSILON);
   assertAlmostEquals(njs.calcJd(0.25), 4, EPSILON);
});

Deno.test('NJS calculate optimal JD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcJdOptimal()[0], 16.941176, EPSILON);
   assertAlmostEquals(njs.calcJdOptimal()[1], 24.097223, EPSILON);
});

Deno.test('NJS calculate reaction time from HJD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcRtFromHjd(), 0.5, EPSILON);
});

Deno.test('NJS calculate reaction time from JD', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcRtFromJd(), 0.5, EPSILON);
});

Deno.test('NJS calculate distance', () => {
   const njs = NoteJumpSpeed.create(120, 16, -1);
   assertAlmostEquals(njs.calcDistance(1), 16, EPSILON);
   assertAlmostEquals(njs.calcDistance(2), 32, EPSILON);
   assertAlmostEquals(njs.calcDistance(3.5), 56, EPSILON);
});
