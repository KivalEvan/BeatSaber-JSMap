import type {
   IWrapBeatmapSubset,
   IWrapInteractiveBeatmap,
} from '../schema/wrapper/types/beatmap.ts';
import { chronological } from './_chronological.ts';
import { isInteractiveObstacle } from './core/obstacle.ts';
import { TimeProcessor } from './timeProcessor.ts';

/**
 * Calculate color notes per second over `duration` in seconds. Returns 0 when duration is 0.
 *
 * @example
 * ```ts
 * import { calculateNps, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { colorNotes: [{ time: 4 }, { time: 5 }] } });
 * calculateNps(map, 2); // 1 note per second
 * ```
 */
export function calculateNps<
   T extends IWrapBeatmapSubset<'colorNotes', never>,
>(beatmap: T, duration: number): number {
   const notes = beatmap.difficulty.colorNotes;
   return duration ? notes.length / duration : 0;
}

/**
 * Calculate peak color notes per second in a trailing `beatCount`-beat window
 * ending at each note. The time processor converts the window to seconds,
 * including BPM changes. Returns 0 when `beatCount` is not positive.
 *
 * @example
 * ```ts
 * import { calculateNpsPeak, TimeProcessor, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { colorNotes: [{ time: 4 }, { time: 5 }] } });
 * calculateNpsPeak(map, 2, new TimeProcessor(120)); // 2 notes per second
 * ```
 */
export function calculateNpsPeak<
   T extends IWrapBeatmapSubset<'colorNotes', 'time'>,
>(beatmap: T, beatCount: number, timeProcessor: Pick<TimeProcessor, 'toRealTime'>): number {
   if (!(beatCount > 0)) return 0;
   let peakNPS = 0;
   let currentSectionStart = 0;
   const notes = chronological(beatmap.difficulty.colorNotes);
   const constantWindowSeconds = timeProcessor instanceof TimeProcessor &&
         timeProcessor.timescale.length === 0
      ? timeProcessor.toRealTime(beatCount)
      : undefined;

   for (let i = 0; i < notes.length; i++) {
      const beat = notes[i].time;
      while (beat - notes[currentSectionStart].time > beatCount) {
         currentSectionStart++;
      }
      const windowSeconds = constantWindowSeconds ??
         (timeProcessor.toRealTime(beat) - timeProcessor.toRealTime(beat - beatCount));
      if (windowSeconds > 0) {
         peakNPS = Math.max(peakNPS, (i - currentSectionStart + 1) / windowSeconds);
      }
   }

   return peakNPS;
}

/**
 * Get the first interactive beat, or `Number.MAX_VALUE` when there are no interactive objects.
 *
 * Color notes, bomb notes, chains and obstacles in middle lane are considered interactive object.
 *
 * @example
 * ```ts
 * import { getFirstInteractiveTime, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { colorNotes: [{ time: 8 }, { time: 4 }] } });
 * getFirstInteractiveTime(map); // beat 4
 * ```
 */
export function getFirstInteractiveTime<
   T extends IWrapInteractiveBeatmap,
>(beatmap: T): number {
   const { colorNotes, bombNotes, chains } = beatmap.difficulty;
   const noteGroups = [colorNotes, bombNotes, chains];
   let first = findFirstInteractiveObstacleTime(beatmap);
   for (let group = 0; group < noteGroups.length; group++) {
      const notes = noteGroups[group];
      for (let i = 0; i < notes.length; i++) first = Math.min(first, notes[i].time);
   }
   return first;
}

/**
 * Get the last interactive beat, or 0 when there are no interactive objects.
 *
 * Color notes, bomb notes, chains and obstacles in middle lane are considered interactive object.
 *
 * @example
 * ```ts
 * import { getLastInteractiveTime, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { colorNotes: [{ time: 8 }, { time: 4 }] } });
 * getLastInteractiveTime(map); // beat 8
 * ```
 */
export function getLastInteractiveTime<
   T extends IWrapInteractiveBeatmap,
>(beatmap: T): number {
   const { colorNotes, bombNotes, chains } = beatmap.difficulty;
   const noteGroups = [colorNotes, bombNotes, chains];
   let last = findLastInteractiveObstacleTime(beatmap);
   for (let group = 0; group < noteGroups.length; group++) {
      const notes = noteGroups[group];
      for (let i = 0; i < notes.length; i++) last = Math.max(last, notes[i].time);
   }
   return last;
}

/**
 * Get the first interactive obstacle's start beat, or `Number.MAX_VALUE` if none exists.
 *
 * @example
 * ```ts
 * import { findFirstInteractiveObstacleTime, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { obstacles: [{ time: 4, posX: 1 }] } });
 * findFirstInteractiveObstacleTime(map); // beat 4
 * ```
 */
export function findFirstInteractiveObstacleTime<
   T extends IWrapBeatmapSubset<'obstacles', 'time' | 'posX' | 'width'>,
>(beatmap: T): number {
   const obstacles = beatmap.difficulty.obstacles;
   let first = Number.MAX_VALUE;
   for (let i = 0; i < obstacles.length; i++) {
      const obstacle = obstacles[i];
      if (isInteractiveObstacle(obstacle)) {
         first = Math.min(first, obstacle.time);
      }
   }
   return first;
}

/**
 * Get the latest interactive obstacle end beat, or 0 if none ends after beat 0.
 *
 * @example
 * ```ts
 * import { findLastInteractiveObstacleTime, wrapper } from '@kvl/bsmap';
 * const map = wrapper.createBeatmap({ difficulty: { obstacles: [{ time: 4, duration: 2, posX: 1 }] } });
 * findLastInteractiveObstacleTime(map); // beat 6
 * ```
 */
export function findLastInteractiveObstacleTime<
   T extends IWrapBeatmapSubset<'obstacles', 'time' | 'posX' | 'duration' | 'width'>,
>(beatmap: T): number {
   let obstacleEnd = 0;
   for (let i = beatmap.difficulty.obstacles.length - 1; i >= 0; i--) {
      if (isInteractiveObstacle(beatmap.difficulty.obstacles[i])) {
         obstacleEnd = Math.max(
            obstacleEnd,
            beatmap.difficulty.obstacles[i].time + beatmap.difficulty.obstacles[i].duration,
         );
      }
   }
   return obstacleEnd;
}
