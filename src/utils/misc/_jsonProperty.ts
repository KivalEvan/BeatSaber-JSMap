/** Preserve JSON keys that would otherwise invoke the prototype setter. */
export function setJsonProperty(
   object: Record<string, unknown>,
   key: string,
   value: unknown,
): void {
   if (key === '__proto__') {
      Object.defineProperty(object, key, {
         value,
         writable: true,
         enumerable: true,
         configurable: true,
      });
   } else {
      object[key] = value;
   }
}
