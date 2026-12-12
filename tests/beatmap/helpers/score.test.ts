import { assertEquals, assertThrows, calculateScore, wrapper } from '../../deps.ts';

Deno.test('chain slices advance the scoring multiplier in beat order', () => {
   const beatmap = wrapper.createBeatmap({
      difficulty: {
         colorNotes: [
            { time: 6 },
            { time: 5 },
            { time: 4 },
            { time: 2 },
            { time: 1, posX: 1, color: 1 },
         ],
         chains: [{ time: 1, posX: 1, color: 1, tailTime: 7, tailPosX: 3, sliceCount: 4 }],
      },
   });

   // The links occur at beats 3, 5 and 7. The note at beat 5 precedes the first 4x link.
   assertEquals(calculateScore(beatmap), 85 + (3 * 115 + 20) * 2 + (115 + 2 * 20) * 4);
});

Deno.test('long chains keep scoring at 8x after the multiplier caps', () => {
   const beatmap = wrapper.createBeatmap({
      difficulty: {
         colorNotes: [{ time: 1 }],
         chains: [{ time: 1, tailTime: 5, sliceCount: 17 }],
      },
   });

   assertEquals(calculateScore(beatmap), 85 + 20 * (4 * 2 + 8 * 4 + 4 * 8));

   beatmap.difficulty.chains[0].sliceCount = 2.5;
   assertThrows(() => calculateScore(beatmap), RangeError);
});

Deno.test('only matching arc endpoints take scoring priority over a chain head', () => {
   const arc = {
      time: 1,
      posX: 1,
      posY: 1,
      tailTime: 2,
      tailPosX: 2,
      tailPosY: 2,
      color: 0,
   } as const;
   const cases = [
      { note: { time: 1, posX: 1, posY: 1, color: 0 }, score: 115 },
      { note: { time: 2, posX: 2, posY: 2, color: 0 }, score: 115 },
      { note: { time: 1, posX: 2, posY: 2, color: 0 }, score: 85 },
      { note: { time: 1, posX: 1, posY: 1, color: 1 }, score: 85 },
   ] as const;
   for (const { note, score } of cases) {
      const beatmap = wrapper.createBeatmap({
         difficulty: {
            colorNotes: [note],
            arcs: [arc],
            chains: [{ ...note, tailTime: note.time + 1, tailPosX: 3, sliceCount: 1 }],
         },
      });
      assertEquals(calculateScore(beatmap), score, JSON.stringify(note));
   }
});
