import {
   assert,
   assertAlmostEquals,
   assertEquals,
   calculateNpsPeak,
   findFirstInteractiveObstacleTime,
   getFirstInteractiveTime,
   sortNoteFn,
   sortV2NoteFn,
   sortV3NoteFn,
   TimeProcessor,
} from './deps.ts';
import { count, generate, info } from '../src/extensions/swing/mod.ts';
import type { Vector2 } from '../src/types/vector.ts';

function note(time: number, posX = 0, color: 0 | 1 = 0) {
   return { time, posX, posY: 0, color, direction: 0, customData: {} };
}

function map<T>(colorNotes: T[]) {
   return { difficulty: { colorNotes, bombNotes: [], chains: [], obstacles: [] } };
}

Deno.test('Peak NPS reads unsorted notes without reordering the map', () => {
   const beats = [0, 100, 101, 1, 2];
   const colorNotes = beats.map((beat) => note(beat));
   assertEquals(calculateNpsPeak(map(colorNotes), 1, new TimeProcessor(120)), 4);
   assertEquals(colorNotes.map((n) => n.time), beats);
});

Deno.test('Peak NPS measures the elapsed seconds of its beat window', () => {
   const tempo = new TimeProcessor(120, [{ b: 8.5, m: 240 }]);
   assertAlmostEquals(calculateNpsPeak(map([note(8), note(9)]), 1, tempo), 2 / 0.375);
});

Deno.test('Peak NPS accepts a beat-to-seconds converter', () => {
   const tempo = { toRealTime: (beat: number) => beat / 2 };
   assertEquals(calculateNpsPeak(map([note(8), note(9)]), 1, tempo), 4);
});

Deno.test('First interactive obstacle is the earliest in any input order', () => {
   const obstacles = [
      { time: 8, posX: 1, width: 1, duration: 1, customData: {} },
      { time: 0, posX: 0, width: 1, duration: 1, customData: {} },
      { time: 2, posX: 2, width: 1, duration: 1, customData: {} },
   ];
   const beatmap = { difficulty: { ...map([note(4)]).difficulty, obstacles } };
   assertEquals(findFirstInteractiveObstacleTime(beatmap), 2);
   assertEquals(getFirstInteractiveTime(beatmap), 2);
   assertEquals(obstacles.map((o) => o.time), [8, 0, 2]);
});

Deno.test('Note comparators order mixed positions in the same coordinate frame', () => {
   const wrapper: (ReturnType<typeof note> & {
      id: string;
      customData: { coordinates?: Vector2; _position?: Vector2 };
   })[] = [
      { id: 'right', ...note(1, 0), customData: { coordinates: [1, 0], _position: [-2, 0] } },
      { id: 'middle', ...note(1, 2), customData: {} },
      { id: 'left', ...note(1, 3), customData: { _position: [-1, 0] } },
      { id: 'middle upper', ...note(1, 0), customData: { coordinates: [0, 1] } },
   ];
   const rawV2 = wrapper.map(({ id, time, posX, posY, customData }) => ({
      id,
      _time: time,
      _lineIndex: posX,
      _lineLayer: posY,
      _customData: { _position: customData.coordinates ?? customData._position },
   }));
   const rawV3 = wrapper.map(({ id, time, posX, posY, customData }) => ({
      id,
      b: time,
      x: posX,
      y: posY,
      customData: { coordinates: customData.coordinates ?? customData._position },
   }));
   const expected = ['left', 'middle', 'middle upper', 'right'];
   assertEquals(wrapper.toSorted(sortNoteFn).map((n) => n.id), expected);
   assertEquals(rawV2.toSorted(sortV2NoteFn).map((n) => n.id), expected);
   assertEquals(rawV3.toSorted(sortV3NoteFn).map((n) => n.id), expected);
});

Deno.test('Swing analysis accepts unsorted notes and keeps authored equal-beat order', () => {
   const earlier = note(0);
   const first = note(2, 1);
   const second = note(2, 3);
   const later = note(4);
   const sorted = [earlier, first, second, later];
   const authored = [later, first, earlier, second];
   const tempo = new TimeProcessor(120);
   const swings = generate(authored, tempo);
   assertEquals(swings, generate(sorted, tempo));
   assert(swings[1].data[0] === first);
   assert(swings[1].data[1] === second);
   assertEquals(count(authored, 2, tempo), { left: [1, 1, 1], right: [0, 0, 0] });
   assertEquals(info(map(authored), tempo, 'Standard', 'ExpertPlus').container, swings);
   assertEquals(authored, [later, first, earlier, second]);
});

Deno.test('Swing counting retains context outside the requested seconds without writing those bins', () => {
   const notes = [note(-0.08), note(0), note(2, 2, 1), note(8)];
   const swings = count(notes, 1, new TimeProcessor(120));
   assertEquals(swings, { left: [0, 0], right: [0, 1] });
   assert(!Object.hasOwn(swings.left, '-1'));
});

Deno.test('Average SPS uses elapsed seconds and preserves totals for a zero-length map', () => {
   const tempo = new TimeProcessor(120, [{ b: 8.5, m: 240 }]);
   const analyze = (notes: ReturnType<typeof note>[]) =>
      info(map(notes), tempo, 'Standard', 'ExpertPlus');
   assertAlmostEquals(analyze([note(8), note(9, 2, 1)]).total.perSecond, 2 / 0.375);
   const single = analyze([note(8)]);
   assertEquals([single.red.total, single.blue.total, single.total.total], [1, 0, 1]);
   assertEquals([single.red.perSecond, single.blue.perSecond, single.total.perSecond], [0, 0, 0]);
});
