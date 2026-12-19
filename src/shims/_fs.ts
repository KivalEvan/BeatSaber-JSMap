/**
 * Optional runtime filesystem module.
 *
 * @module
 * @throws If a non-`TypeError` import failure prevents module initialization.
 */

import type fsType from 'node:fs';
import { isBun, isNode } from './_utils.ts';

let fs: typeof fsType | null = null;

if (isNode || isBun) {
   try {
      fs = await import('node' + ':fs');
   } catch (e) {
      if (e instanceof TypeError) {
         fs = null;
      } else {
         throw e;
      }
   }
}

export default fs;
