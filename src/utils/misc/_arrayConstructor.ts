import { hasOwn } from './_hasOwn.ts';

/** Custom constructors and array subclasses can expose or replace the result via Symbol.species. */
export function hasDefaultArrayConstructor(items: unknown[]): boolean {
   return Array.isArray(items) && Object.getPrototypeOf(items) === Array.prototype &&
      !hasOwn(items, 'constructor') && items.constructor === Array;
}
