import {
   isDiagonal,
   isHorizontal,
   isInline,
   isSlantedWindow,
   isVertical,
   isWindow,
   resolveGridDistance,
} from '../../beatmap/helpers/core/gridObject.ts';
import { chronological } from '../../beatmap/helpers/_chronological.ts';
import type { TimeProcessor } from '../../beatmap/helpers/timeProcessor.ts';
import { NoteDirection } from '../../beatmap/schema/shared/types/constants.ts';
import type { IWrapBaseNote } from '../../beatmap/schema/wrapper/types/baseNote.ts';
import type { IWrapBaseObject } from '../../beatmap/schema/wrapper/types/baseObject.ts';
import { checkDirection } from '../placement/note.ts';
import type { ISwingAnalysisBaseNote, ISwingContainer } from './types/swing.ts';

/**
 * Generate swings from beatmap notes.
 */
export function generate<T extends ISwingAnalysisBaseNote>(
   notes: T[],
   timeProc: TimeProcessor,
): ISwingContainer<T>[] {
   return generateChronological(chronological(notes), timeProc);
}

export function generateChronological<T extends ISwingAnalysisBaseNote>(
   notes: T[],
   timeProc: TimeProcessor,
): ISwingContainer<T>[] {
   const sc: ISwingContainer<T>[] = [];
   let ebpm = 0;
   let ebpmSwing = 0;
   let minSpeed: number;
   let maxSpeed: number;
   const firstNote: { [key: number]: T } = {};
   const lastNote: { [key: number]: T } = {};
   const swingNoteArray: { [key: number]: T[] } = {
      0: [],
      1: [],
   };
   for (const n of notes) {
      const { color } = n;
      const swingNotes = swingNoteArray[color];
      if (!swingNotes) continue;
      const previous = lastNote[color];
      if (previous && next(n, previous, timeProc, swingNotes)) {
         minSpeed = calcMinSliderSpeed(swingNotes, timeProc);
         maxSpeed = calcMaxSliderSpeed(swingNotes, timeProc);
         if (!(minSpeed > 0 && maxSpeed !== Infinity)) {
            minSpeed = 0;
            maxSpeed = 0;
         }
         ebpmSwing = calcEBPMBetweenObject(n, firstNote[color], timeProc);
         ebpm = calcEBPMBetweenObject(n, previous, timeProc);
         sc.push({
            time: timeProc.toRealTime(firstNote[color].time),
            duration: timeProc.toRealTime(previous.time) -
               timeProc.toRealTime(firstNote[color].time),
            data: swingNotes,
            ebpm,
            ebpmSwing,
            maxSpeed,
            minSpeed,
         });
         firstNote[color] = n;
         swingNoteArray[color] = [n];
      } else {
         if (!previous) firstNote[color] = n;
         swingNotes.push(n);
      }
      lastNote[color] = n;
   }
   for (let color = 0; color < 2; color++) {
      if (lastNote[color]) {
         minSpeed = calcMinSliderSpeed(swingNoteArray[color], timeProc);
         maxSpeed = calcMaxSliderSpeed(swingNoteArray[color], timeProc);
         if (!(minSpeed > 0 && maxSpeed !== Infinity)) {
            minSpeed = 0;
            maxSpeed = 0;
         }
         sc.push({
            time: timeProc.toRealTime(firstNote[color].time),
            duration: timeProc.toRealTime(lastNote[color].time) -
               timeProc.toRealTime(firstNote[color].time),
            data: swingNoteArray[color],
            ebpm,
            ebpmSwing,
            maxSpeed,
            minSpeed,
         });
      }
   }
   return sc;
}

// Thanks Qwasyx#3000 for improved swing detection
/**
 * Check if next swing happen from `prevNote` to `currNote`.
 */
export function next<
   T extends Pick<IWrapBaseNote, 'time' | 'posX' | 'posY' | 'direction'>,
>(
   currentNote: T,
   previousNote: T,
   timeProc: TimeProcessor,
   context?: T[],
): boolean {
   if (context && context.length > 0) {
      if (
         timeProc.toRealTime(previousNote.time) + 0.005 <
            timeProc.toRealTime(currentNote.time) &&
         currentNote.direction !== NoteDirection.ANY
      ) {
         for (const n of context) {
            if (
               n.direction !== NoteDirection.ANY &&
               checkDirection(currentNote, n, 90, false)
            ) {
               return true;
            }
         }
      }
      for (const other of context) {
         if (isInline(currentNote, other)) {
            return true;
         }
      }
   }
   return (
      (isWindow(currentNote, previousNote) &&
         timeProc.toRealTime(currentNote.time) -
                  timeProc.toRealTime(previousNote.time) >
            0.08) ||
      timeProc.toRealTime(currentNote.time) -
               timeProc.toRealTime(previousNote.time) >
         0.07
   );
}

/** Calculate effective BPM between `currObj` and `prevObj`. */
export function calcEBPMBetweenObject<T extends Pick<IWrapBaseObject, 'time'>>(
   currObj: T,
   prevObj: T,
   timeProc: TimeProcessor,
): number {
   return (
      timeProc.bpm /
      (timeProc.toBeatTime(
         timeProc.toRealTime(currObj.time) - timeProc.toRealTime(prevObj.time),
         false,
      ) *
         2)
   );
}

/**
 * Calculate minimum slider speed given notes in a swing.
 *
 * Higher value is slower.
 */
function calcMinSliderSpeed<
   T extends Pick<IWrapBaseNote, 'time' | 'posX' | 'posY'>,
>(notes: T[], timeProc: TimeProcessor): number {
   let hasStraight = false;
   let hasDiagonal = false;
   let curvedSpeed = 0;
   let speed = Number.NEGATIVE_INFINITY;
   const length = notes.length;
   for (let i = 0; i < length; i++) {
      if (!(i in notes)) {
         speed = Math.max(speed, Number.NaN);
         continue;
      }
      void notes[i];
      if (i === 0) {
         speed = Math.max(speed, 0);
         continue;
      }
      const distance = resolveGridDistance(notes[i], notes[i - 1]) || 1;
      if (
         (isHorizontal(notes[i], notes[i - 1]) ||
            isVertical(notes[i], notes[i - 1])) &&
         !hasStraight
      ) {
         hasStraight = true;
         curvedSpeed = (timeProc.toRealTime(notes[i].time) -
            timeProc.toRealTime(notes[i - 1].time)) /
            distance;
      }
      hasDiagonal = isDiagonal(notes[i], notes[i - 1]) ||
         isSlantedWindow(notes[i], notes[i - 1]) ||
         hasDiagonal;
      speed = Math.max(
         speed,
         (timeProc.toRealTime(notes[i].time) - timeProc.toRealTime(notes[i - 1].time)) /
            distance,
      );
   }
   if (hasStraight && hasDiagonal) {
      return curvedSpeed;
   }
   return speed;
}

/**
 * Calculate maximum slider speed given notes in a swing.
 *
 * Lower value is faster.
 */
function calcMaxSliderSpeed<
   T extends Pick<IWrapBaseNote, 'time' | 'posX' | 'posY'>,
>(notes: T[], timeProc: TimeProcessor): number {
   let hasStraight = false;
   let hasDiagonal = false;
   let curvedSpeed = Number.MAX_SAFE_INTEGER;
   let speed = Number.POSITIVE_INFINITY;
   const length = notes.length;
   for (let i = 0; i < length; i++) {
      if (!(i in notes)) {
         speed = Math.min(speed, Number.NaN);
         continue;
      }
      void notes[i];
      if (i === 0) {
         speed = Math.min(speed, Number.MAX_SAFE_INTEGER);
         continue;
      }
      const distance = resolveGridDistance(notes[i], notes[i - 1]) || 1;
      if (
         (isHorizontal(notes[i], notes[i - 1]) ||
            isVertical(notes[i], notes[i - 1])) &&
         !hasStraight
      ) {
         hasStraight = true;
         curvedSpeed = (timeProc.toRealTime(notes[i].time) -
            timeProc.toRealTime(notes[i - 1].time)) /
            distance;
      }
      hasDiagonal = isDiagonal(notes[i], notes[i - 1]) ||
         isSlantedWindow(notes[i], notes[i - 1]) ||
         hasDiagonal;
      speed = Math.min(
         speed,
         (timeProc.toRealTime(notes[i].time) - timeProc.toRealTime(notes[i - 1].time)) /
            distance,
      );
   }
   if (hasStraight && hasDiagonal) {
      return curvedSpeed;
   }
   return speed;
}
