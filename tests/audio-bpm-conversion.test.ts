import {
   assert,
   assertAlmostEquals,
   assertEquals,
   assertThrows,
   AudioData,
   BPMEvent,
} from './deps.ts';

Deno.test('AudioData accumulates tempo durations before rounding sample boundaries', () => {
   const audio = new AudioData().fromBpmEvents(
      BPMEvent.create(
         { time: 0, bpm: 120 },
         { time: 4, bpm: 137 },
         { time: 7, bpm: 127 },
         { time: 9, bpm: 60 },
      ),
      48000,
      252420,
   );

   assertEquals(audio.frequency, 48000);
   assertEquals(audio.sampleCount, 252420);
   assertEquals(audio.bpmData, [
      { startBeat: 0, endBeat: 4, startSampleIndex: 0, endSampleIndex: 96000 },
      { startBeat: 4, endBeat: 7, startSampleIndex: 96000, endSampleIndex: 159065 },
      { startBeat: 7, endBeat: 9, startSampleIndex: 159065, endSampleIndex: 204420 },
      { startBeat: 9, endBeat: 10, startSampleIndex: 204420, endSampleIndex: 252420 },
   ]);
   const events = audio.getBpmEvents();
   assertEquals(events.map((event) => event.time), [0, 4, 7, 9]);
   assertAlmostEquals(events[0].bpm, 120);
   assertAlmostEquals(events[1].bpm, 137, 0.003);
   assertAlmostEquals(events[2].bpm, 127, 0.003);
   assertAlmostEquals(events[3].bpm, 60);
});

Deno.test('AudioData uses the first BPM for the lead-in and reuses the stored sample count', () => {
   const audio = new AudioData({ sampleCount: 88200 });
   audio.fromBpmEvents(BPMEvent.create({ time: 2, bpm: 120 }));

   assertEquals(audio.frequency, 44100);
   assertEquals(audio.sampleCount, 88200);
   assertEquals(audio.bpmData, [
      { startBeat: 2, endBeat: 4, startSampleIndex: 44100, endSampleIndex: 88200 },
   ]);
   audio.fromBpmEvents(BPMEvent.create({ time: 0, bpm: 60 }), 44100, 0);
   assertEquals(audio.bpmData, [
      { startBeat: 0, endBeat: 2, startSampleIndex: 0, endSampleIndex: 88200 },
   ]);
   const before = structuredClone(audio);
   audio.fromBpmEvents([], 0, 0);
   assertEquals(structuredClone(audio), before);
});

Deno.test('AudioData rejects unusable BPM event regions before replacing existing timing', () => {
   const audio = new AudioData({
      frequency: 44100,
      sampleCount: 44100,
      bpmData: [{ startBeat: 0, endBeat: 2, startSampleIndex: 0, endSampleIndex: 44100 }],
   });
   const before = structuredClone(audio);
   const regions = audio.bpmData;
   const events = BPMEvent.create({ time: 0, bpm: 120 }, { time: 2, bpm: 90 });

   assertThrows(() => audio.fromBpmEvents(events, 0, 96000), RangeError);
   assertThrows(() => audio.fromBpmEvents(events, 48000, 0), RangeError);
   assertThrows(() => audio.fromBpmEvents(events, 48000, 48000), RangeError);
   assertThrows(
      () =>
         audio.fromBpmEvents([events[0], BPMEvent.createOne({ time: 0, bpm: 90 })], 48000, 96000),
      RangeError,
   );
   assertThrows(
      () =>
         audio.fromBpmEvents(
            [events[0], BPMEvent.createOne({ time: 0.00001, bpm: 90 })],
            48000,
            96000,
         ),
      RangeError,
   );
   assertThrows(
      () => audio.fromBpmEvents([events[0], BPMEvent.createOne({ time: 2, bpm: 0 })], 48000, 96000),
      RangeError,
   );
   assertEquals(structuredClone(audio), before);
   assert(audio.bpmData === regions);
});

Deno.test('AudioData only derives BPM when a region has usable frequency and length', () => {
   const audio = new AudioData();
   assertEquals(audio.getBpmEvents(), []);
   audio.bpmData = [{ startBeat: 0, endBeat: 2, startSampleIndex: 0, endSampleIndex: 44100 }];
   assertThrows(() => audio.getBpmEvents(), RangeError);

   audio.frequency = 44100;
   assertEquals(audio.getBpmEvents(), [{ time: 0, bpm: 120, customData: {} }]);
   audio.bpmData[0].endBeat = 0;
   assertThrows(() => audio.getBpmEvents(), RangeError);
   audio.bpmData[0].endBeat = 2;
   audio.bpmData[0].endSampleIndex = 0;
   assertThrows(() => audio.getBpmEvents(), RangeError);
});
