import type { IBPMChangeTime, IBPMTimeScale } from '../schema/shared/types/timeProcessor.ts';
import type {
   IBPMChange as IV2BPMChange,
   IBPMChangeOld,
} from '../schema/v2/types/custom/bpmChange.ts';
import type { IBPMChange as IV3BPMChange } from '../schema/v3/types/custom/bpmChange.ts';
import type { IBPMEvent } from '../schema/v3/types/bpmEvent.ts';
import type { IWrapBPMEvent } from '../schema/wrapper/types/bpmEvent.ts';
import { getLogger } from '../../logger.ts';

function tag(name: string): string[] {
   return ['helpers', 'timeProcessor', name];
}

function legacyChangeTime(
   time: number,
   previous: IBPMChangeTime | undefined,
   bpm: number,
   offset: number,
): number {
   return previous
      ? Math.ceil(((time - previous.time) / bpm) * previous.BPM + previous.newTime - 0.01)
      : Math.ceil(time - (offset * bpm) / 60 - 0.01);
}

/** Time processor for various utility around adjusted beat time, JSON time, reaction time, etc. */
export class TimeProcessor {
   bpm: number;
   private _bpmChange: IBPMChangeTime[];
   private _timeScale: IBPMTimeScale[];
   private _offset: number;
   #preparedBpm: number;
   #derivedScales?: WeakMap<IBPMTimeScale, { scale: number; usesBaseBpm: boolean }>;

   constructor(
      bpm: number,
      bpmChange: (
         | IV2BPMChange
         | IBPMChangeOld
         | IV3BPMChange
         | IBPMEvent
         | Omit<IBPMEvent, 'customData'>
         | IBPMTimeScale
      )[] = [],
      offset: number = 0,
   ) {
      const logger = getLogger();

      this.bpm = bpm;
      this.#preparedBpm = bpm;
      this._offset = offset / 1000;
      this._timeScale = this.getTimeScale(
         bpmChange.filter(
            (bc) => ('m' in bc || 'bpm' in bc || 'timescale' in bc) && !('o' in bc),
         ) as IBPMEvent[],
      );
      this._bpmChange = this.getBpmChangeTime(
         bpmChange.filter(
            (bc) =>
               ('BPM' in bc && 'metronomeOffset' in bc) ||
               (('_bpm' in bc || '_BPM' in bc) && '_metronomeOffset' in bc) ||
               ('m' in bc && 'o' in bc),
         ) as (IV2BPMChange | IBPMChangeOld | IV3BPMChange)[],
      );
      if (this._timeScale.length && this._bpmChange.length) {
         logger?.tWarn(
            tag('constructor'),
            'BPM change and BPM event should not be used along side together to avoid confusion between editors and in-game behaviour',
         );
      }
   }

   /**
    * Create and return an instance of BeatPerMinute class.
    * ```ts
    * const bpm = BeatPerMinute.create(bpm, bpmc, 0);
    * ```
    */
   static create = (
      bpm: number,
      bpmChange?: (
         | IV2BPMChange
         | IBPMChangeOld
         | IV3BPMChange
         | IBPMEvent
         | Omit<IBPMEvent, 'customData'>
         | IBPMTimeScale
      )[],
      offset?: number,
   ): TimeProcessor => {
      return new TimeProcessor(bpm, bpmChange, offset);
   };

   get change(): IBPMChangeTime[] {
      this.refreshTiming();
      return this._bpmChange;
   }
   set change(
      val: (IBPMChangeTime | IV2BPMChange | IBPMChangeOld | IV3BPMChange)[],
   ) {
      this.refreshTiming();
      this._bpmChange = this.getBpmChangeTime(val);
   }
   get timescale(): IBPMTimeScale[] {
      this.refreshTiming();
      return this._timeScale;
   }
   set timescale(
      val: (
         | IBPMTimeScale
         | IBPMEvent
         | Omit<IBPMEvent, 'customData'>
      )[],
   ) {
      this.refreshTiming();
      this._timeScale = this.getTimeScale(val);
   }
   get offset(): number {
      return this._offset * 1000;
   }
   set offset(val: number) {
      this.refreshTiming(val / 1000);
   }

   // Keep bpm a public field. Recalculate only when its value or the legacy offset changes.
   private refreshTiming(offset = this._offset): void {
      const bpm = this.bpm;
      const bpmChanged = !Object.is(bpm, this.#preparedBpm);
      if (!bpmChanged && Object.is(offset, this._offset)) return;

      if (bpmChanged) this.refreshScales(bpm);
      for (let i = 0; i < this._bpmChange.length; i++) {
         const change = this._bpmChange[i];
         const newTime = legacyChangeTime(change.time, this._bpmChange[i - 1], bpm, offset);
         if (change.newTime === newTime) continue;
         if (Object.isFrozen(this._bpmChange)) this._bpmChange = this._bpmChange.slice();
         this._bpmChange[i] = { ...change, newTime };
      }
      this.#preparedBpm = bpm;
      this._offset = offset;
   }

   private refreshScales(bpm: number): void {
      if (!this.#derivedScales || !this._timeScale.length) return;
      if (Object.isFrozen(this._timeScale)) this._timeScale = this._timeScale.slice();
      const replacements = new Map<IBPMTimeScale, IBPMTimeScale>();
      for (let i = 0; i < this._timeScale.length; i++) {
         const event = this._timeScale[i];
         const derived = this.#derivedScales.get(event);
         if (!derived) continue;
         if (event.scale !== undefined && !Object.is(event.scale, derived.scale)) {
            // A caller explicitly edited this live scale.
            this.#derivedScales.delete(event);
            continue;
         }
         let next = replacements.get(event);
         if (!next) {
            const usesBaseBpm = derived.usesBaseBpm && event.bpm === this.#preparedBpm;
            const eventBpm = usesBaseBpm ? bpm : event.bpm;
            const scale = usesBaseBpm ? 1 : bpm / eventBpm;
            // Other processors may still be using the original row.
            next = { ...event, bpm: eventBpm, scale };
            this.#derivedScales.set(next, { scale, usesBaseBpm });
            replacements.set(event, next);
         }
         this._timeScale[i] = next;
      }
   }

   /**
    * Create new BPM change object that allow time to be read according to editor.
    * ```ts
    * const newBpmChange = bpm.getBpmChangeTime(bpmc);
    * ```
    */
   private getBpmChangeTime(
      bpmc: (
         | IBPMChangeTime
         | IV2BPMChange
         | IBPMChangeOld
         | IV3BPMChange
      )[] = [],
   ): IBPMChangeTime[] {
      const bpmChange: IBPMChangeTime[] = [];
      bpmc = [...bpmc].sort(
         (a, b) =>
            ((a as IBPMChangeTime).time ??
               (a as IV2BPMChange)._time ??
               (a as IV3BPMChange).b) -
            ((b as IBPMChangeTime).time ??
               (b as IV2BPMChange)._time ??
               (b as IV3BPMChange).b),
      );
      for (let i = 0; i < bpmc.length; i++) {
         const curBPMC: IBPMChangeTime = {
            time: (bpmc[i] as IBPMChangeTime).time ??
               (bpmc[i] as IV2BPMChange)._time ??
               (bpmc[i] as IV3BPMChange).b,
            BPM: (bpmc[i] as IBPMChangeTime).BPM ??
               (bpmc[i] as IV2BPMChange)._BPM ??
               (bpmc[i] as IBPMChangeOld)._bpm ??
               (bpmc[i] as IV3BPMChange).m,
            beatsPerBar: (bpmc[i] as IBPMChangeTime).beatsPerBar ??
               (bpmc[i] as IV2BPMChange)._beatsPerBar ??
               (bpmc[i] as IV3BPMChange).p,
            metronomeOffset: (bpmc[i] as IBPMChangeTime).metronomeOffset ??
               (bpmc[i] as IV2BPMChange)._metronomeOffset ??
               (bpmc[i] as IV3BPMChange).o,
            newTime: 0,
         };
         curBPMC.newTime = legacyChangeTime(curBPMC.time, bpmChange[i - 1], this.bpm, this._offset);
         bpmChange.push(curBPMC);
      }
      return bpmChange;
   }

   /**
    * Create new time scale object that adjust beat to BPM event.
    * ```ts
    * const newTimeScale = bpm.getTimeScale(bpmc);
    * ```
    */
   private getTimeScale(
      bpmc: (
         | IBPMTimeScale
         | IWrapBPMEvent
         | Omit<IBPMEvent, 'customData'>
      )[] = [],
   ): IBPMTimeScale[] {
      return [...bpmc]
         .sort(
            (a, b) =>
               ((a as IWrapBPMEvent).time ?? (a as IV3BPMChange).b) -
               ((b as IWrapBPMEvent).time ?? (b as IV3BPMChange).b),
         )
         .map((el) => {
            if ('scale' in el && el.scale !== undefined) return el;
            const hasBpm = 'bpm' in el;
            const usesBaseBpm = !hasBpm && !el.m;
            const bpm = hasBpm ? el.bpm : el.m || this.bpm;
            const time = hasBpm ? el.time : el.b || 0;
            const scale = usesBaseBpm ? 1 : this.bpm / bpm;
            const event = { time, bpm, scale };
            this.#derivedScales ??= new WeakMap();
            this.#derivedScales.set(event, { scale, usesBaseBpm });
            return event;
         });
   }

   /**
    * Adjust beat time by offset.
    * ```ts
    * const removedOffset = bpm.offsetBegone(beat);
    * ```
    */
   private offsetBegone(beat: number): number {
      if (this._offset === 0) return beat;
      return this.toBeatTime(this.toRealTime(beat, false) - this._offset);
   }

   getBpmAtTime(beat: number): number {
      const scales = this.timescale;
      for (let i = scales.length - 1; i >= 0; i--) {
         const event = scales[i];
         if (event.time <= beat) return event.bpm ?? this.bpm;
      }
      return this.bpm;
   }

   /**
    * Convert beat time at an offset beat to real-time in second.
    * ```ts
    * const durationSecond = bpm.toRealTimeOffset(obstacleTime, obstacleDuration);
    * ```
    */
   toRealTimeAtOffset(offset: number, beat: number, timescale = true): number {
      if (!timescale) {
         return (beat / this.bpm) * 60;
      }
      const scales = this.timescale;
      for (let i = scales.length - 1; i >= 0; i--) {
         if (offset > scales[i].time) {
            return ((beat * scales[i].scale!) / this.bpm) * 60;
         }
      }
      return (beat / this.bpm) * 60;
   }

   /**
    * Convert beat time to real-time in second.
    * ```ts
    * const realTime = bpm.toRealTime(beat);
    * ```
    */
   // this is stupid
   toRealTime(beat: number, timescale = true): number {
      if (!timescale) {
         return (beat / this.bpm) * 60;
      }
      let calculatedBeat = 0;
      const scales = this.timescale;
      for (let i = scales.length - 1; i >= 0; i--) {
         if (beat > scales[i].time) {
            calculatedBeat += (beat - scales[i].time) * scales[i].scale!;
            beat = scales[i].time;
         }
      }
      return ((beat + calculatedBeat) / this.bpm) * 60;
   }

   /**
    * Convert real-time in second to beat time.
    * ```ts
    * const beatTime = bpm.toBeatTime(rt);
    * ```
    */
   // this is stupid 2 electric boogaloo
   toBeatTime(seconds: number, timescale = true): number {
      if (!timescale) {
         return (seconds * this.bpm) / 60;
      }
      let calculatedSecond = 0;
      const scales = this.timescale;
      for (let i = scales.length - 1; i >= 0; i--) {
         const currentSeconds = this.toRealTime(
            scales[i].time,
            timescale,
         );
         if (seconds > currentSeconds) {
            calculatedSecond += (seconds - currentSeconds) / scales[i].scale!;
            seconds = currentSeconds;
         }
      }
      return this.toBeatTime(seconds + calculatedSecond, false);
   }

   /**
    * Convert editor beat time to actual JSON time.
    * ```ts
    * const JsonTime = bpm.toJsonTime(beat);
    * ```
    *
    * This only works with custom data BPM change.
    */
   toJsonTime(beat: number): number {
      const changes = this.change;
      for (let i = changes.length - 1; i >= 0; i--) {
         if (beat > changes[i].newTime) {
            return (
               ((beat - changes[i].newTime) / changes[i].BPM) *
                  this.bpm +
               changes[i].time
            );
         }
      }
      return this.toBeatTime(this.toRealTime(beat, false) + this._offset);
   }

   /**
    * Adjust beat time from BPM changes and offset.
    * ```ts
    * const adjustedBeat = bpm.adjustTime(beat);
    * ```
    *
    * @deprecated only use if you are using info custom data song offset, typically exist in older v2 beatmaps
    */
   adjustTime(beat: number): number {
      const changes = this.change;
      for (let i = changes.length - 1; i >= 0; i--) {
         if (beat > changes[i].time) {
            return (
               ((beat - changes[i].time) / this.bpm) *
                  changes[i].BPM +
               changes[i].newTime
            );
         }
      }
      return this.offsetBegone(beat);
   }
}
