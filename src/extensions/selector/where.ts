// deno-lint-ignore-file no-explicit-any
import type { IFilter } from './types/filter.ts';
import type { DeepPartial } from '../../types/utils.ts';

function compareValue(origin: any, compare: any): boolean {
   if (
      Array.isArray(compare) &&
      Array.isArray(origin) &&
      compare.length === origin.length
   ) {
      return compare.every((v, i) => compareValue(origin[i], v));
   }
   if (
      origin !== null && typeof origin === 'object' &&
      compare !== null && typeof compare === 'object' &&
      Object.keys(origin).length === Object.keys(compare).length
   ) {
      for (const k in compare) {
         if (!(k in origin)) {
            return false;
         }
         if (!compareValue(origin[k], compare[k])) {
            return false;
         }
      }
      return true;
   }
   return origin === compare;
}

/**
 * Query function on class object array.
 *
 * @throws {RangeError} If recursive comparison exceeds the call stack, as when a
 * circular reference in a filter is matched against a circular object property.
 *
 * ```ts
 * const notesFilter = where(notes, { include: { x: 2, y: [1, 0] }, exclude: { customData: ['color'] } });
 * console.log(...notesFilter);
 * ```
 */
export function where<T extends Record<string, any>, U extends DeepPartial<T>>(
   objects: T[],
   filter: IFilter<U> = {},
): T[] {
   function include(o: T): boolean {
      for (const k in filter.include) {
         const key = k as keyof T;
         const value = filter.include[k];
         const match = Array.isArray(value)
            ? value.some((p) => compareValue(p, o[key]))
            : compareValue(value, o[key]);
         if (match) return true;
      }
      return false;
   }

   function keep(o: T): boolean {
      for (const k in filter.exclude) {
         const key = k as keyof T;
         const value = filter.exclude[k];
         const match = Array.isArray(value)
            ? value.some((p) => compareValue(p, o[key]))
            : compareValue(value, o[key]);
         if (match) return false;
      }
      return true;
   }

   const select = objects.filter;
   if (select !== Array.prototype.filter || !Array.isArray(objects)) {
      return Reflect.apply(select, objects, [include]).filter(keep);
   }

   // Match filter's read order. A proxy can supply a constructor without an own property.
   const length = Math.trunc(objects.length);
   const constructor = objects.constructor;
   if (constructor !== Array && constructor !== undefined) {
      // Let filter handle Symbol.species. A fresh target avoids extra descriptor
      // checks on the caller's proxy while forwarding sparse array lookups.
      const source = new Proxy([], {
         has: (_, key) => key in objects,
         get(_, key) {
            if (key === 'length') return length;
            if (key === 'constructor') return constructor;
            return Reflect.get(objects, key);
         },
      });
      return Reflect.apply(select, source, [include]).filter(keep);
   }

   const included: T[] = [];
   for (let i = 0; i < length; i++) {
      if (!(i in objects)) continue;
      const o = objects[i];
      if (include(o)) included.push(o);
   }

   // Finish every inclusion check before reading exclusions.
   let count = 0;
   for (let i = 0; i < included.length; i++) {
      const o = included[i];
      if (keep(o)) included[count++] = o;
   }
   included.length = count;
   return included;
}
