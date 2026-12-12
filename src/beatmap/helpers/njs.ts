import type { DifficultyName } from '../schema/shared/types/difficulty.ts';

/**
 * Calculate jump duration, distance, and reaction time from note jump speed.
 * BPM is in beats per minute, speed is in game units per second, and offset
 * is in beats. Speed defaults to 10 and offset to 0. Optional calculation
 * arguments default to values derived from the current settings.
 *
 * @example
 * ```ts
 * import { NoteJumpSpeed } from '@kvl/bsmap';
 *
 * const jump = new NoteJumpSpeed(120, 16);
 * jump.calcJd(); // 32 game units
 * ```
 */
export class NoteJumpSpeed {
   static readonly HJD_START: number = 4;
   static readonly HJD_MIN: number = 0.25;

   bpm: number;
   value: number;
   offset: number;

   constructor(bpm: number, njs = 10, sdm = 0) {
      this.bpm = bpm;
      this.value = njs;
      this.offset = sdm;
   }

   /**
    * Create a jump calculator. Speed defaults to 10 and offset to 0 beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = NoteJumpSpeed.create(120, 16, 0);
    * jump.reactionTime; // 1 second
    * ```
    */
   static create(bpm: number, njs?: number, sdm?: number): NoteJumpSpeed {
      return new NoteJumpSpeed(bpm, njs, sdm);
   }

   /** Suggested fallback speeds by difficulty. They are not applied automatically. */
   static readonly FallbackNJS: { readonly [key in DifficultyName]: number } = {
      ExpertPlus: 16,
      Expert: 12,
      Hard: 10,
      Normal: 10,
      Easy: 10,
   } as const;

   get hjd(): number {
      return this.calcHjd();
   }
   get jd(): number {
      return this.calcJd();
   }
   get reactionTime(): number {
      return this.calcRtFromHjd();
   }

   /**
    * Half jump duration in beats. Defaults to the stored offset in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcHjd(); // 2 beats
    * ```
    */
   calcHjd(offset: number = this.offset): number {
      const maxHalfJump = 17.999; // Beat Games, this is not how you fix float inconsistencies
      const num = 60 / this.bpm;
      let hjd = NoteJumpSpeed.HJD_START;
      while (this.value * num * hjd > maxHalfJump) hjd /= 2;
      if (hjd < 1) hjd = 1;

      return Math.max(hjd + offset, NoteJumpSpeed.HJD_MIN);
   }

   /**
    * Convert jump distance in game units to half jump duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcHjdFromJd(32); // 2 beats
    * ```
    */
   calcHjdFromJd(jd: number = this.calcJd()): number {
      return jd / ((60 / this.bpm) * this.value * 2);
   }

   /**
    * Convert reaction time in seconds to half jump duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcHjdFromRt(1); // 2 beats
    * ```
    */
   calcHjdFromRt(rt: number = this.calcRtFromHjd()): number {
      return rt / (60 / this.bpm);
   }

   /**
    * Find the beat offset for a half jump duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcOffsetFromHjd(2.5); // 0.5 beats
    * ```
    */
   calcOffsetFromHjd(hjd: number): number {
      return hjd - this.calcHjd(0);
   }

   /**
    * Find the beat offset for a reaction time in seconds.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcOffsetFromRt(1.25); // 0.5 beats
    * ```
    */
   calcOffsetFromRt(rt: number = this.calcRtFromHjd()): number {
      return rt / (60 / this.bpm) - this.calcHjd(0);
   }

   /**
    * Jump distance in game units for a half jump duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcJd(2); // 32 game units
    * ```
    */
   calcJd(hjd: number = this.calcHjd()): number {
      return this.value * (60 / this.bpm) * hjd * 2;
   }

   /**
    * Suggested lower and upper jump distances in game units for this speed.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * const [low, high] = jump.calcJdOptimal();
    * ```
    */
   calcJdOptimal(): [low: number, high: number] {
      return [
         -(18 / (this.value + 1)) + 18,
         18 * (1 / 1.07) ** this.value + 18,
      ];
   }

   /**
    * Reaction time in seconds for a jump distance in game units.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcRtFromJd(32); // 1 second
    * ```
    */
   calcRtFromJd(jd: number = this.calcJd()): number {
      return jd / (2 * this.value);
   }

   /**
    * Reaction time in seconds for a half jump duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcRtFromHjd(2); // 1 second
    * ```
    */
   calcRtFromHjd(hjd: number = this.calcHjd()): number {
      return (60 / this.bpm) * hjd;
   }

   /**
    * Distance in game units for twice the given duration in beats.
    *
    * @example
    * ```ts
    * import { NoteJumpSpeed } from '@kvl/bsmap';
    *
    * const jump = new NoteJumpSpeed(120, 16);
    * jump.calcDistance(2); // 32 game units
    * ```
    */
   calcDistance(beat: number): number {
      return ((this.value * 60) / this.bpm) * beat * 2;
   }
}
