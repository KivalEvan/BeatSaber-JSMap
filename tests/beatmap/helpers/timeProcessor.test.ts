import { EPSILON } from '../../constants.ts';
import { assert, assertAlmostEquals, assertEquals, TimeProcessor, type v2 } from '../../deps.ts';

Deno.test('Time Processor create instance from constructor', () => {
   const bpm0 = new TimeProcessor(128);
   assertEquals(bpm0.bpm, 128);
   assertEquals(bpm0.offset, 0);
   assertEquals(bpm0.timescale, []);
   assertEquals(bpm0.change, []);

   const bpm1 = new TimeProcessor(128, []);
   assertEquals(bpm1.bpm, 128);
   assertEquals(bpm1.offset, 0);
   assertEquals(bpm1.timescale, []);
   assertEquals(bpm1.change, []);

   const bpm2 = new TimeProcessor(
      128,
      [
         { b: 0, m: 64 },
         { b: 12, m: 128 },
      ],
      123,
   );
   assertEquals(bpm2.bpm, 128);
   assertAlmostEquals(bpm2.offset, 123, EPSILON);
   assertEquals(bpm2.timescale, [
      { time: 0, bpm: 64, scale: 2 },
      { time: 12, bpm: 128, scale: 1 },
   ]);
   assertEquals(bpm2.change, []);

   const bpm3 = new TimeProcessor(
      128,
      [
         { _time: 0, _BPM: 64, _beatsPerBar: 4, _metronomeOffset: 4 },
         { b: 12, m: 128, p: 4, o: 4 },
         {
            _time: 24,
            _bpm: 256,
            _beatsPerBar: 4,
            _metronomeOffset: 4,
         } as v2.IBPMChangeOld,
      ],
      123,
   );
   assertEquals(bpm3.bpm, 128);
   assertAlmostEquals(bpm3.offset, 123, EPSILON);
   assertEquals(bpm3.timescale, []);
   assertEquals(bpm3.change, [
      { time: 0, newTime: 0, BPM: 64, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 12, newTime: 6, BPM: 128, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 24, newTime: 18, BPM: 256, beatsPerBar: 4, metronomeOffset: 4 },
   ]);
});

Deno.test('Time Processor create instance from static create', () => {
   const bpm0 = TimeProcessor.create(128);
   assertEquals(bpm0.bpm, 128);
   assertEquals(bpm0.offset, 0);
   assertEquals(bpm0.timescale, []);
   assertEquals(bpm0.change, []);

   const bpm1 = TimeProcessor.create(128, []);
   assertEquals(bpm1.bpm, 128);
   assertEquals(bpm1.offset, 0);
   assertEquals(bpm1.timescale, []);
   assertEquals(bpm1.change, []);

   const bpm2 = TimeProcessor.create(
      128,
      [
         { b: 0, m: 64 },
         { time: 12, bpm: 128 },
      ],
      123,
   );
   assertEquals(bpm2.bpm, 128);
   assertAlmostEquals(bpm2.offset, 123, EPSILON);
   assertEquals(bpm2.timescale, [
      { time: 0, bpm: 64, scale: 2 },
      { time: 12, bpm: 128, scale: 1 },
   ]);
   assertEquals(bpm2.change, []);

   const bpm3 = TimeProcessor.create(
      128,
      [
         { _time: 0, _BPM: 64, _beatsPerBar: 4, _metronomeOffset: 4 },
         { b: 12, m: 128, p: 4, o: 4 },
         {
            _time: 24,
            _bpm: 256,
            _beatsPerBar: 4,
            _metronomeOffset: 4,
         } as v2.IBPMChangeOld,
      ],
      123,
   );
   assertEquals(bpm3.bpm, 128);
   assertAlmostEquals(bpm3.offset, 123, EPSILON);
   assertEquals(bpm3.timescale, []);
   assertEquals(bpm3.change, [
      { time: 0, newTime: 0, BPM: 64, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 12, newTime: 6, BPM: 128, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 24, newTime: 18, BPM: 256, beatsPerBar: 4, metronomeOffset: 4 },
   ]);
});

Deno.test('Time Processor getter/setter', () => {
   const bpm = TimeProcessor.create(
      128,
      [
         { _time: 0, _BPM: 64, _beatsPerBar: 4, _metronomeOffset: 4 },
         { b: 12, m: 128, p: 4, o: 4 },
         {
            _time: 24,
            _bpm: 256,
            _beatsPerBar: 4,
            _metronomeOffset: 4,
         } as v2.IBPMChangeOld,
      ],
      123,
   );

   bpm.bpm = 120;
   bpm.offset = 100;
   bpm.timescale = [
      { b: 0, m: 60 },
      { time: 12, bpm: 120 },
      { time: 24, bpm: 240, scale: 0.5 },
   ];
   bpm.change = [
      { _time: 0, _BPM: 60, _beatsPerBar: 4, _metronomeOffset: 4 },
      { b: 12, m: 120, p: 4, o: 4 },
      {
         _time: 24,
         _bpm: 240,
         _beatsPerBar: 4,
         _metronomeOffset: 4,
      } as v2.IBPMChangeOld,
   ];

   assertEquals(bpm.bpm, 120);
   assertAlmostEquals(bpm.offset, 100, EPSILON);
   assertEquals(bpm.timescale, [
      { time: 0, bpm: 60, scale: 2 },
      { time: 12, bpm: 120, scale: 1 },
      { time: 24, bpm: 240, scale: 0.5 },
   ]);
   assertEquals(bpm.change, [
      { time: 0, newTime: 0, BPM: 60, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 12, newTime: 6, BPM: 120, beatsPerBar: 4, metronomeOffset: 4 },
      { time: 24, newTime: 18, BPM: 240, beatsPerBar: 4, metronomeOffset: 4 },
   ]);
});

Deno.test('Time Processor BPM lookups are repeatable and preserve time conversions', () => {
   const bpm = new TimeProcessor(120, [{ b: 4, m: 150 }, { b: 8, m: 180 }]);
   const beat = 12;
   const seconds = bpm.toRealTime(beat);
   const convertedBeat = bpm.toBeatTime(seconds);
   const offsetSeconds = bpm.toRealTimeAtOffset(beat, 3);
   const lookups = [[beat, 180], [beat, 180], [8, 180], [6, 150], [3, 120]];

   for (const [lookupBeat, expectedBpm] of lookups) {
      assertEquals(bpm.getBpmAtTime(lookupBeat), expectedBpm);
      assertEquals(bpm.toRealTime(beat), seconds);
      assertEquals(bpm.toBeatTime(seconds), convertedBeat);
      assertEquals(bpm.toRealTimeAtOffset(beat, 3), offsetSeconds);
   }
});

Deno.test('Time Processor derives a scale when an event scale is explicitly undefined', () => {
   const event = { time: 4, bpm: 240, scale: undefined };
   const bpm = new TimeProcessor(120, [event]);

   assertAlmostEquals(bpm.toRealTime(8), 3, EPSILON);
   assertAlmostEquals(bpm.toBeatTime(3), 8, EPSILON);
   assertAlmostEquals(bpm.toRealTimeAtOffset(8, 4), 1, EPSILON);
   assertEquals(event.scale, undefined);
});

Deno.test('Time Processor base BPM changes refresh derived scales and preserve authored scales', () => {
   const authored = { time: 8, bpm: 240, scale: 0.5 };
   const bpm = new TimeProcessor(120, [{ b: 4, m: 180 }, authored, { b: 12, m: 0 }]);
   const scales = bpm.timescale;

   bpm.bpm = 240;

   assert(bpm.timescale === scales);
   assert(scales[1] === authored);
   assertEquals(bpm.getBpmAtTime(4), 180);
   assertAlmostEquals(bpm.toRealTimeAtOffset(4, 4), 1, EPSILON);
   assertAlmostEquals(bpm.toRealTimeAtOffset(6, 4), 4 / 3, EPSILON);
   assertAlmostEquals(bpm.toRealTimeAtOffset(10, 4), 0.5, EPSILON);
   assertEquals(bpm.getBpmAtTime(12), 240);
   assertAlmostEquals(bpm.toRealTime(16), 23 / 6, EPSILON);
   assertAlmostEquals(bpm.toBeatTime(23 / 6), 16, EPSILON);
});

Deno.test('Time Processor preserves an explicit edit to a previously derived scale', () => {
   const bpm = new TimeProcessor(120, [{ b: 4, m: 240 }]);
   bpm.timescale[0].scale = 0.75;
   bpm.bpm = 240;

   assertAlmostEquals(bpm.toRealTime(8), 1.75, EPSILON);
});

Deno.test('Time Processor supports subclass BPM fields and keeps BPM in serialized instances', () => {
   class CustomTempo extends TimeProcessor {
      override bpm = 60;
   }
   const bpm = new CustomTempo(120, [{ time: 4, bpm: 240 }]);
   assertEquals(Object.getOwnPropertyDescriptor(bpm, 'bpm'), {
      value: 60,
      writable: true,
      enumerable: true,
      configurable: true,
   });
   assertEquals(JSON.parse(JSON.stringify(new TimeProcessor(120))).bpm, 120);
   assertAlmostEquals(bpm.toRealTime(8), 5, EPSILON);
});

Deno.test('Time Processor refreshes its own timing when another processor reuses its scales', () => {
   const first = new TimeProcessor(120, [{ time: 4, bpm: 240 }]);
   const scales = first.timescale;
   const second = new TimeProcessor(120, scales);

   first.bpm = 60;

   assertAlmostEquals(first.toRealTime(8), 5, EPSILON);
   assertAlmostEquals(second.toRealTime(8), 3, EPSILON);
   assert(first.timescale === scales);
   assertEquals(scales[0].scale, 0.25);
});

Deno.test('Time Processor refreshes frozen derived records without mutating them', () => {
   const bpm = new TimeProcessor(120, [{ b: 4, m: 240 }, { b: 4, m: 60, p: 4, o: 0 }]);
   const scale = Object.freeze(bpm.timescale[0]);
   const change = Object.freeze(bpm.change[0]);

   bpm.bpm = 60;
   bpm.offset = 1000;

   assertAlmostEquals(bpm.toRealTime(8), 5, EPSILON);
   assertAlmostEquals(bpm.adjustTime(12), 11, EPSILON);
   assertEquals(scale.scale, 0.5);
   assertEquals(change.newTime, 4);
});

Deno.test('Time Processor base BPM and offset changes refresh legacy beat conversions', () => {
   const bpm = new TimeProcessor(120, [
      { b: 10, m: 180, p: 4, o: 0 },
      { b: 4, m: 60, p: 4, o: 0 },
   ]);
   const changes = bpm.change;

   assertAlmostEquals(bpm.adjustTime(12), 10, EPSILON);
   bpm.bpm = 60;
   assertAlmostEquals(bpm.adjustTime(12), 16, EPSILON);
   bpm.offset = 1000;

   assert(bpm.change === changes);
   assertAlmostEquals(bpm.adjustTime(12), 15, EPSILON);
   assertAlmostEquals(bpm.toJsonTime(15), 12, EPSILON);
});

Deno.test('Time Processor adjust beat time', () => {
   const bpm = new TimeProcessor(
      120,
      [{ _time: 10, _BPM: 60, _beatsPerBar: 4, _metronomeOffset: 4 }],
      100,
   );

   assertAlmostEquals(bpm.adjustTime(1), 0.8, EPSILON);
   assertAlmostEquals(bpm.adjustTime(16), 13, EPSILON);
});

Deno.test('Time Processor beat to JSON time', () => {
   const bpm = new TimeProcessor(
      120,
      [{ _time: 10, _BPM: 60, _beatsPerBar: 4, _metronomeOffset: 4 }],
      100,
   );

   assertAlmostEquals(bpm.toJsonTime(0.8), 1, EPSILON);
   assertAlmostEquals(bpm.toJsonTime(13), 16, EPSILON);
});

Deno.test('Time Processor second to beat time', () => {
   const bpm = TimeProcessor.create(
      128,
      [
         { _time: 0, _BPM: 64, _beatsPerBar: 4, _metronomeOffset: 4 },
         { b: 12, m: 128, p: 4, o: 4 },
         {
            _time: 24,
            _bpm: 256,
            _beatsPerBar: 4,
            _metronomeOffset: 4,
         } as v2.IBPMChangeOld,
      ],
      123,
   );

   bpm.bpm = 120;
   bpm.offset = 100;
   bpm.timescale = [
      { b: 0, m: 60 },
      { time: 12, bpm: 120 },
      { time: 24, bpm: 240, scale: 0.5 },
   ];
   bpm.change = [
      { _time: 0, _BPM: 60, _beatsPerBar: 4, _metronomeOffset: 4 },
      { b: 12, m: 120, p: 4, o: 4 },
      {
         _time: 24,
         _bpm: 240,
         _beatsPerBar: 4,
         _metronomeOffset: 4,
      } as v2.IBPMChangeOld,
   ];

   assertAlmostEquals(bpm.toBeatTime(20, true), 32, EPSILON);
   assertAlmostEquals(bpm.toBeatTime(20, false), 40, EPSILON);
});

Deno.test('Time Processor beat to real time', () => {
   const bpm = TimeProcessor.create(
      128,
      [
         { _time: 0, _BPM: 64, _beatsPerBar: 4, _metronomeOffset: 4 },
         { b: 12, m: 128, p: 4, o: 4 },
         {
            _time: 24,
            _bpm: 256,
            _beatsPerBar: 4,
            _metronomeOffset: 4,
         } as v2.IBPMChangeOld,
      ],
      123,
   );

   bpm.bpm = 120;
   bpm.offset = 100;
   bpm.timescale = [
      { b: 0, m: 60 },
      { time: 12, bpm: 120 },
      { time: 24, bpm: 240, scale: 0.5 },
   ];
   bpm.change = [
      { _time: 0, _BPM: 60, _beatsPerBar: 4, _metronomeOffset: 4 },
      { b: 12, m: 120, p: 4, o: 4 },
      {
         _time: 24,
         _bpm: 240,
         _beatsPerBar: 4,
         _metronomeOffset: 4,
      } as v2.IBPMChangeOld,
   ];

   assertAlmostEquals(bpm.toRealTime(20, true), 16, EPSILON);
   assertAlmostEquals(bpm.toRealTime(20, false), 10, EPSILON);
});
