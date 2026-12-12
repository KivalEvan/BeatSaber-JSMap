import { sortObjectFn } from './sort.ts';

/** Reuse ordered input and preserve authored order among objects on the same beat. */
export function chronological<T extends { time: number }>(objects: T[]): T[] {
   for (let i = 1; i < objects.length; i++) {
      if (objects[i].time < objects[i - 1].time) {
         return [...objects].sort(sortObjectFn);
      }
   }
   return objects;
}
