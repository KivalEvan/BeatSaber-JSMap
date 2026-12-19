import type { IWrapBeatmap } from '../schema/wrapper/types/beatmap.ts';
import { hasDefaultArrayConstructor } from '../../utils/misc/_arrayConstructor.ts';
import { setJsonProperty } from '../../utils/misc/_jsonProperty.ts';

function captureColumn<T, K extends keyof T>(items: T[], key: K): T[K][] {
   const map = items.map;
   if (map !== Array.prototype.map || !hasDefaultArrayConstructor(items)) {
      return Reflect.apply(map, items, [(item: T) => item[key]]);
   }
   const values = new Array<T[K]>(items.length);
   for (let i = 0; i < values.length; i++) {
      // Match map's initial length and skip holes even if a getter changes the source.
      if (i in items) values[i] = items[i][key];
   }
   return values;
}

// Save only the columns replaced by the built-in converters. Nested custom
// data and lighting payloads stay shared, including transfer-mode aliases.
export function captureConversion(data: IWrapBeatmap, target: number, sort: boolean): () => void {
   const { version, difficulty: d, lightshow: l } = data;
   const { colorNotes, bombNotes, obstacles, rotationEvents } = d;
   const { useNormalEventsAsCompatibleEvents } = l;
   const restore: (() => void)[] = [];

   function column<T, K extends keyof T>(items: T[], key: K) {
      const values = captureColumn(items, key);
      restore.push(() => {
         values.forEach((value, i) => items[i][key] = value);
         if (items.length !== values.length) items.length = values.length;
      });
   }

   function keys(object: Record<string, unknown>) {
      const original = { ...object };
      restore.push(() => {
         for (const key of Object.keys(object)) delete object[key];
         for (const key of Object.keys(original)) setJsonProperty(object, key, original[key]);
      });
   }

   if ((version <= 2) !== (target <= 2)) {
      keys(d.customData);
      if (target !== 1) {
         column(colorNotes, 'direction');
         column(colorNotes, 'angleOffset');
      }
      if (version === 2 || target === 2) {
         column(colorNotes, 'customData');
         column(bombNotes, 'customData');
         column(obstacles, 'customData');
         column(l.basicEvents, 'customData');
         const key = target === 2 ? 'worldRotation' : '_rotation';
         for (const group of [d.arcs, l.waypoints]) {
            for (const item of group) {
               if (item.customData[key] !== undefined) keys(item.customData);
            }
         }
      }
   }
   if (version === 4 || target === 4 && rotationEvents.length) {
      column(colorNotes, 'laneRotation');
      column(bombNotes, 'laneRotation');
      column(obstacles, 'laneRotation');
      column(l.waypoints, 'laneRotation');
      column(d.arcs, 'laneRotation');
      column(d.arcs, 'tailLaneRotation');
      column(d.chains, 'laneRotation');
      column(d.chains, 'tailLaneRotation');
   }

   // Core class adapters sort in place, including events inside lighting boxes.
   // Restore their order before restoring columns by index.
   function order(items: unknown[]) {
      if (!items.length) return;
      const original = items.slice();
      restore.push(() => {
         // Unchanged slots and lengths may be read-only even when the elements are mutable.
         if (items.length !== original.length) items.length = original.length;
         original.forEach((item, i) => {
            if (items[i] !== item) items[i] = item;
         });
      });
   }
   if (sort && 'sort' in data && typeof data.sort === 'function') {
      for (const group of [d, l]) {
         for (const items of Object.values(group)) if (Array.isArray(items)) order(items);
      }
      for (
         const groups of [
            l.lightColorEventBoxGroups,
            l.lightRotationEventBoxGroups,
            l.lightTranslationEventBoxGroups,
            l.fxEventBoxGroups,
         ]
      ) {
         for (const group of groups) for (const box of group.boxes) order(box.events);
      }
   }

   return () => {
      for (let i = restore.length - 1; i >= 0; i--) restore[i]();
      data.version = version;
      d.colorNotes = colorNotes;
      d.bombNotes = bombNotes;
      d.obstacles = obstacles;
      d.rotationEvents = rotationEvents;
      l.useNormalEventsAsCompatibleEvents = useNormalEventsAsCompatibleEvents;
   };
}
