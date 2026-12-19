import { chronological } from '../../beatmap/helpers/_chronological.ts';
import { getFirstInteractiveTime, getLastInteractiveTime } from '../../beatmap/helpers/beatmap.ts';
import type { TimeProcessor } from '../../beatmap/helpers/timeProcessor.ts';
import type { CharacteristicName } from '../../beatmap/schema/shared/types/characteristic.ts';
import type { DifficultyName } from '../../beatmap/schema/shared/types/difficulty.ts';
import { median } from '../../utils/math/helpers.ts';
import { generateChronological, next } from './swing.ts';
import type {
   ISwingAnalysis,
   ISwingAnalysisBaseNote,
   ISwingAnalysisBeatmap,
   ISwingCount,
} from './types/swing.ts';

// derived from Uninstaller's Swings Per Second tool
// some variable or function may have been modified
// translating from Python to JavaScript is hard
// this is special function SPS used by ScoreSaber
/**
 * Count the number of swings in period.
 *
 * @throws {RangeError} If `Math.floor(duration + 1)` is not a valid array length.
 */
export function count<T extends ISwingAnalysisBaseNote>(
   colorNotes: T[],
   duration: number,
   timeProc: TimeProcessor,
): ISwingCount {
   return countChronological(chronological(colorNotes), duration, timeProc);
}

/** @throws {RangeError} If `Math.floor(duration + 1)` is not a valid array length. */
function countChronological<T extends ISwingAnalysisBaseNote>(
   colorNotes: T[],
   duration: number,
   timeProc: TimeProcessor,
): ISwingCount {
   const binCount = Math.floor(duration + 1);
   const swingCount: ISwingCount = {
      left: new Array(binCount).fill(0),
      right: new Array(binCount).fill(0),
   };
   const lastNotes: (T | undefined)[] = [];
   for (let i = 0; i < colorNotes.length; i++) {
      const note = colorNotes[i];
      const { color } = note;
      if (color !== 0 && color !== 1) continue;
      const previous = lastNotes[color];
      lastNotes[color] = note;
      const bin = Math.floor(timeProc.toRealTime(note.time));
      if (bin >= 0 && bin < binCount && (!previous || next(note, previous, timeProc))) {
         const bins = color === 0 ? swingCount.left : swingCount.right;
         bins[bin]++;
      }
   }
   return swingCount;
}

function calcMaxRollingSps(swingArray: number[], x: number): number {
   if (!swingArray.length) {
      return 0;
   }
   if (swingArray.length < x) {
      return sumRange(swingArray, 0, swingArray.length) / swingArray.length;
   }
   let currentSPS = sumRange(swingArray, 0, x);
   let maxSPS = currentSPS;
   for (let i = 0; i < swingArray.length - x; i++) {
      currentSPS = currentSPS - swingArray[i] + swingArray[i + x];
      maxSPS = Math.max(maxSPS, currentSPS);
   }
   return maxSPS / x;
}

/** @throws {TypeError} If the range contains no array elements. */
function sumRange(array: number[], start: number, end: number): number {
   let sum = 0;
   let hasValue = false;
   for (let i = start; i < end; i++) {
      if (!(i in array)) continue;
      if (hasValue) {
         sum += array[i];
      } else {
         sum = array[i];
         hasValue = true;
      }
   }
   if (!hasValue) {
      throw new TypeError('Reduce of empty array with no initial value');
   }
   return sum;
}

/**
 * Generate swing analysis from beatmap.
 *
 * Port from Uninstaller's Swings Per Second tool
 *
 * @throws {RangeError} If the last interactive time in seconds would produce
 * a nonfinite swing bin count or one above the maximum array length.
 */
export function info<T extends ISwingAnalysisBeatmap>(
   beatmap: T,
   timeProc: TimeProcessor,
   characteristic: CharacteristicName,
   difficulty: DifficultyName,
): ISwingAnalysis<ISwingAnalysisBaseNote> {
   const interval = 10;
   const notes = chronological(beatmap.difficulty.colorNotes);
   const spsInfo = {
      characteristic: characteristic,
      difficulty: difficulty,
      red: { perSecond: 0, peak: 0, median: 0, total: 0 },
      blue: { perSecond: 0, peak: 0, median: 0, total: 0 },
      total: { perSecond: 0, peak: 0, median: 0, total: 0 },
      container: generateChronological(notes, timeProc),
   };
   const firstTime = timeProc.toRealTime(getFirstInteractiveTime(beatmap));
   const lastTime = timeProc.toRealTime(getLastInteractiveTime(beatmap));
   const duration = lastTime - firstTime;
   const swing = countChronological(notes, Math.max(lastTime, 0), timeProc);
   const swingTotal = new Array<number>(swing.left.length);
   let redTotal = 0;
   let blueTotal = 0;
   for (let i = 0; i < swingTotal.length; i++) {
      const red = swing.left[i];
      const blue = swing.right[i];
      redTotal += red;
      blueTotal += blue;
      swingTotal[i] = red + blue;
   }
   if (redTotal + blueTotal === 0) {
      return spsInfo as ISwingAnalysis<T['difficulty']['colorNotes'][number]>;
   }
   const swingIntervalRed: number[] = [];
   const swingIntervalBlue: number[] = [];
   const swingIntervalTotal: number[] = [];

   for (
      let i = 0, len = Math.ceil(swingTotal.length / interval);
      i < len;
      i++
   ) {
      const sliceStart = i * interval;
      let maxInterval = interval;
      if (maxInterval + sliceStart > swingTotal.length) {
         maxInterval = swingTotal.length - sliceStart;
      }
      const sliceEnd = sliceStart + maxInterval;
      swingIntervalRed.push(sumRange(swing.left, sliceStart, sliceEnd) / maxInterval);
      swingIntervalBlue.push(sumRange(swing.right, sliceStart, sliceEnd) / maxInterval);
      swingIntervalTotal.push(sumRange(swingTotal, sliceStart, sliceEnd) / maxInterval);
   }

   spsInfo.red.total = redTotal;
   spsInfo.red.perSecond = duration > 0 ? spsInfo.red.total / duration : 0;
   spsInfo.red.peak = calcMaxRollingSps(swing.left, interval);
   spsInfo.red.median = median(swingIntervalRed);
   spsInfo.blue.total = blueTotal;
   spsInfo.blue.perSecond = duration > 0 ? spsInfo.blue.total / duration : 0;
   spsInfo.blue.peak = calcMaxRollingSps(swing.right, interval);
   spsInfo.blue.median = median(swingIntervalBlue);
   spsInfo.total.total = spsInfo.red.total + spsInfo.blue.total;
   spsInfo.total.perSecond = duration > 0 ? spsInfo.total.total / duration : 0;
   spsInfo.total.peak = calcMaxRollingSps(swingTotal, interval);
   spsInfo.total.median = median(swingIntervalTotal);

   return spsInfo as ISwingAnalysis<T['difficulty']['colorNotes'][number]>;
}

/**
 * Get first swings analysis that exceeds 40% progression drop.
 */
export function getProgressionMax<T extends ISwingAnalysisBaseNote>(
   spsAnalysisArray: ISwingAnalysis<T>[],
   minThreshold: number,
): {
   result: ISwingAnalysis<T>;
   comparedTo?: ISwingAnalysis<T>;
} | null {
   let previousSps = 0;
   let comparedTo;
   for (const spsAnalysis of spsAnalysisArray) {
      const baselineSps = spsAnalysis.total.perSecond;
      if (!baselineSps) continue;

      let percentageDropped;
      if (previousSps) {
         percentageDropped = Math.abs(1 - baselineSps / previousSps) * 100;
      }
      if (
         percentageDropped &&
         previousSps > minThreshold &&
         percentageDropped > 40
      ) {
         return { result: spsAnalysis, comparedTo };
      }
      comparedTo = spsAnalysis;
      previousSps = baselineSps;
   }
   return null;
}

/**
 * Get first swings analysis that does not reach 10% progression drop.
 */
export function getProgressionMin<T extends ISwingAnalysisBaseNote>(
   spsArray: ISwingAnalysis<T>[],
   minThreshold: number,
): { result: ISwingAnalysis<T>; comparedTo?: ISwingAnalysis<T> } | null {
   let previousSps = 0;
   let comparedTo;
   for (const spsMap of spsArray) {
      const baselineSps = spsMap.total.perSecond;
      if (!baselineSps) continue;

      let percentageDropped;
      if (previousSps) {
         percentageDropped = Math.abs(1 - baselineSps / previousSps) * 100;
      }
      if (
         percentageDropped &&
         previousSps > minThreshold &&
         percentageDropped < 10
      ) {
         return { result: spsMap, comparedTo };
      }
      comparedTo = spsMap;
      previousSps = baselineSps;
   }
   return null;
}

/**
 * Calculate total percentage drop from highest to lowest swings analysis.
 */
export function calcSpsTotalPercDrop<T extends ISwingAnalysisBaseNote>(
   spsArray: ISwingAnalysis<T>[],
): number {
   let highest = 0;
   let lowest = Number.MAX_SAFE_INTEGER;
   for (let i = 0, l = spsArray.length; i < l; i++) {
      if (!(i in spsArray)) continue;
      const spsMap = spsArray[i];
      const overall = spsMap.total.perSecond;
      if (overall > 0) {
         highest = Math.max(highest, overall);
         lowest = Math.min(lowest, overall);
      }
   }
   return highest || (highest && lowest) ? (1 - lowest / highest) * 100 : 0;
}

/**
 * Get lowest SPS.
 */
export function getSpsLowest<T extends ISwingAnalysisBaseNote>(
   spsArray: ISwingAnalysis<T>[],
): number {
   let lowest = Number.MAX_SAFE_INTEGER;
   const length = spsArray.length;
   for (let i = 0; i < length; i++) {
      lowest = Math.min(
         lowest,
         i in spsArray ? spsArray[i].total.perSecond : Number.NaN,
      );
   }
   return lowest;
}

/**
 * Get highest SPS.
 */
export function getSpsHighest<T extends ISwingAnalysisBaseNote>(
   spsArray: ISwingAnalysis<T>[],
): number {
   let highest = 0;
   const length = spsArray.length;
   for (let i = 0; i < length; i++) {
      highest = Math.max(
         highest,
         i in spsArray ? spsArray[i].total.perSecond : Number.NaN,
      );
   }
   return highest;
}
