import type { GenericAudioDataFilename } from '../../beatmap/schema/shared/types/filename.ts';
import type {
   IWrapAudioData,
   IWrapAudioDataBPM,
   IWrapAudioDataLUFS,
} from '../../beatmap/schema/wrapper/types/audioData.ts';
import type { IWrapBPMEvent } from '../../beatmap/schema/wrapper/types/bpmEvent.ts';
import type { DeepPartial, LooseAutocomplete } from '../../types/utils.ts';
import { deepCopy } from '../../utils/misc/json.ts';
import { BaseItem } from './abstract/baseItem.ts';
import { createAudioData } from '../../beatmap/schema/wrapper/audioData.ts';

/** @throws {RangeError} If the frequency is nonpositive or nonfinite. */
function assertPositiveFrequency(frequency: number): void {
   if (!Number.isFinite(frequency) || frequency <= 0) {
      throw new RangeError('Audio frequency must be finite and positive');
   }
}

/**
 * Core beatmap audio data.
 *
 * This object is writable into file.
 */
export class AudioData extends BaseItem implements IWrapAudioData {
   static defaultValue: IWrapAudioData = /* @__PURE__ */ createAudioData();

   static createOne(data: DeepPartial<IWrapAudioData> = {}): AudioData {
      return new this(data);
   }
   static create(...data: DeepPartial<IWrapAudioData>[]): AudioData[] {
      return data.length ? data.map((obj) => new this(obj)) : [new this()];
   }
   constructor(data: DeepPartial<IWrapAudioData> = {}) {
      super();
      this.version = data.version ?? AudioData.defaultValue.version;
      this.filename = data.filename ?? AudioData.defaultValue.filename;
      this.audioChecksum = data.audioChecksum ?? AudioData.defaultValue.audioChecksum;
      this.sampleCount = data.sampleCount ?? AudioData.defaultValue.sampleCount;
      this.frequency = data.frequency ?? AudioData.defaultValue.frequency;
      this.bpmData = (data.bpmData ?? AudioData.defaultValue.bpmData).map((e) => ({
         startBeat: e?.startBeat || 0,
         startSampleIndex: e?.startSampleIndex || 0,
         endBeat: e?.endBeat || 0,
         endSampleIndex: e?.endSampleIndex || 0,
      }));
      this.lufsData = (data.lufsData ?? AudioData.defaultValue.lufsData).map((e) => ({
         startSampleIndex: e?.startSampleIndex || 0,
         endSampleIndex: e?.endSampleIndex || 0,
         lufs: e?.lufs || 0,
      }));
      this.customData = deepCopy(data.customData ?? AudioData.defaultValue.customData);
   }

   override isValid(fn?: (object: this) => boolean, override?: boolean): boolean {
      return override ? super.isValid(fn, override) : super.isValid(fn, override) &&
         this.frequency >= 0 &&
         this.sampleCount >= 0 &&
         this.bpmData.every(
            (bpm) => bpm.endBeat > bpm.startBeat && bpm.endSampleIndex > bpm.startSampleIndex,
         );
   }

   version: number;
   filename: string;

   audioChecksum: string;
   sampleCount: number;
   frequency: number;
   bpmData: IWrapAudioDataBPM[];
   lufsData: IWrapAudioDataLUFS[];

   setFilename(filename: LooseAutocomplete<GenericAudioDataFilename>): this {
      this.filename = filename;
      return this;
   }
   setVersion(version: number): this {
      this.version = version;
      return this;
   }
   setSampleCount(value: number): this {
      this.sampleCount = value;
      return this;
   }
   setFrequency(value: number): this {
      this.frequency = value;
      return this;
   }

   /**
    * Builds audio regions from BPM events in beat order. The first BPM also applies
    * from beat zero to the first event's beat when calculating its start sample.
    * Omit `sampleCount` or pass zero to reuse the stored sample count.
    * An empty event list leaves the audio data unchanged.
    *
    * @throws {RangeError} If the frequency or any BPM is nonpositive or nonfinite,
    * the sample count is not a nonnegative safe integer, or the first beat is negative.
    * Beat boundaries must be finite and strictly increasing. Each region must span
    * at least one sample within the audio.
    */
   fromBpmEvents(data: IWrapBPMEvent[], frequency = 44100, sampleCount?: number): this {
      if (!data.length) return this;
      assertPositiveFrequency(frequency);
      if (sampleCount === undefined || sampleCount === 0) sampleCount = this.sampleCount;
      if (!Number.isSafeInteger(sampleCount) || sampleCount < 0) {
         throw new RangeError('Audio sample count must be a nonnegative integer');
      }
      if (!Number.isFinite(data[0].time) || data[0].time < 0) {
         throw new RangeError('The first BPM event beat must be finite and nonnegative');
      }

      const bpmData: IWrapAudioDataBPM[] = [];
      let elapsedSeconds = 0;
      let startSampleIndex = 0;
      for (let i = 0; i < data.length; i++) {
         const { time: startBeat, bpm } = data[i];
         if (!Number.isFinite(bpm) || bpm <= 0) {
            throw new RangeError('BPM events must have a finite, positive BPM');
         }
         if (i === 0 && startBeat > 0) {
            elapsedSeconds = (startBeat * 60) / bpm;
            startSampleIndex = Math.floor(elapsedSeconds * frequency);
         }

         const nextEvent = data[i + 1];
         let endSampleIndex = sampleCount;
         let endBeat: number;
         if (nextEvent) {
            endBeat = nextEvent.time;
            elapsedSeconds += ((endBeat - startBeat) * 60) / bpm;
            endSampleIndex = Math.floor(elapsedSeconds * frequency);
         } else {
            endBeat = startBeat + ((endSampleIndex - startSampleIndex) / frequency) * (bpm / 60);
         }
         if (!Number.isFinite(endBeat) || endBeat <= startBeat) {
            throw new RangeError('Audio BPM regions must have increasing, finite beat boundaries');
         }
         if (!(endSampleIndex > startSampleIndex && endSampleIndex <= sampleCount)) {
            throw new RangeError(
               'Audio BPM regions must occupy samples within the audio sample count',
            );
         }
         bpmData.push({ startSampleIndex, endSampleIndex, startBeat, endBeat });
         startSampleIndex = endSampleIndex;
      }

      this.frequency = frequency;
      this.sampleCount = sampleCount;
      this.bpmData = bpmData;
      return this;
   }

   /**
    * Read BPM events from the stored audio regions. An empty region list returns an empty array.
    *
    * @throws {RangeError} If the region list is nonempty and the frequency, a region's
    * duration in seconds, or a region's span in beats is nonpositive or nonfinite.
    */
   getBpmEvents(): IWrapBPMEvent[] {
      const { bpmData } = this;
      if (!bpmData.length) return [];
      assertPositiveFrequency(this.frequency);
      return bpmData.map((bd) => {
         const seconds = (bd.endSampleIndex - bd.startSampleIndex) / this.frequency;
         const beats = bd.endBeat - bd.startBeat;
         if (!Number.isFinite(seconds) || seconds <= 0 || !Number.isFinite(beats) || beats <= 0) {
            throw new RangeError(
               'Audio BPM regions must have finite, positive sample and beat spans',
            );
         }
         return {
            time: bd.startBeat,
            bpm: (beats / seconds) * 60,
            customData: {},
         };
      });
   }

   override sort(): this {
      this.bpmData.sort((a, b) => a.startBeat - b.startBeat);
      return this;
   }
}
