// deno-lint-ignore-file no-explicit-any
import { getLogger } from '../logger.ts';
import { fs } from './fs.ts';
import { path } from './path.ts';

function tag(name: string): string[] {
   return ['fs', name];
}

/**
 * Check numbers visited by `JSON.stringify`, including `toJSON` output.
 *
 * @throws {Error} If a number is non-finite.
 */
function assertFiniteNumberInTraversal(key: string, value: any): any {
   if (typeof value === 'number' && !Number.isFinite(value)) {
      throw new Error(
         key === ''
            ? 'Cannot serialise non-finite number at root of JSON (NaN or Infinity).'
            : `Cannot serialise non-finite number at key "${key}" during serialisation (NaN or Infinity).`,
      );
   }
   return value;
}

const temporarySeed = Math.floor(Math.random() * 36 ** 8)
   .toString(36)
   .padStart(8, '0');

const temporaryCounterMax = 36 ** 4;

let temporaryCounter = 0;

const activeTemporaryPaths = new Set<string>();

/**
 * Reserve a temporary path beside the destination.
 *
 * Active names are unique within this module instance. Other module instances
 * or execution contexts can collide.
 *
 * @throws {Error} If all temporary paths for the destination directory are reserved.
 * @throws If the path shim cannot derive a temporary path.
 */
function reserveTemporaryPath(destination: string): string {
   const dir = path.dirname(destination);
   for (let attempt = 0; attempt < temporaryCounterMax; attempt++) {
      temporaryCounter = (temporaryCounter + 1) % temporaryCounterMax;
      const seq = temporaryCounter.toString(36).padStart(4, '0');
      const tmpPath = path.join(dir, `bsmap.${seq}.${temporarySeed}.tmp`);
      if (!activeTemporaryPaths.has(tmpPath)) {
         activeTemporaryPaths.add(tmpPath);
         return tmpPath;
      }
   }
   throw new Error(
      `Temporary path space exhausted for "${destination}" after ${temporaryCounterMax} attempts.`,
   );
}

/**
 * Read and parse a JSON file asynchronously.
 *
 * @throws Synchronously if the filesystem shim cannot start the read.
 * @throws Rejects if reading the file fails.
 * @throws {SyntaxError} Rejects if the file contains invalid JSON.
 */
export function readJSONFile(path: string): Promise<Record<string, any>> {
   const logger = getLogger();
   logger?.tInfo(tag('readJSONFile'), `Async reading JSON file from ${path}`);
   return fs.readTextFile(path).then(JSON.parse);
}

/**
 * Read and parse a JSON file synchronously.
 *
 * @throws If the filesystem shim cannot read the file.
 * @throws {SyntaxError} If the file contains invalid JSON.
 */
export function readJSONFileSync(path: string): Record<string, any> {
   const logger = getLogger();
   logger?.tInfo(tag('readJSONFileSync'), `Sync reading JSON file from ${path}`);
   return JSON.parse(fs.readTextFileSync(path));
}

/**
 * Serialize JSON and replace the destination using a temporary file.
 *
 * @throws {Error} Synchronously if the JSON contains a non-finite number.
 * @throws {TypeError} Synchronously if JSON serialization encounters a cycle or a BigInt.
 * @throws Synchronously if a `toJSON` method throws or temporary path reservation fails.
 * @throws Rejects if writing or renaming the temporary file fails.
 */
export function writeJSONFile(
   path: string,
   json: Record<string, any>,
   format?: number,
): Promise<void> {
   const logger = getLogger();
   logger?.tInfo(tag('writeJSONFile'), `Async writing JSON file to ${path}`);
   // Serialize before reservation so validation throws synchronously.
   const data = JSON.stringify(json, assertFiniteNumberInTraversal, format);
   const tmpPath = reserveTemporaryPath(path);
   return (async (): Promise<void> => {
      try {
         await fs.writeTextFile(tmpPath, data);
         await fs.rename(tmpPath, path);
      } catch (e) {
         try {
            await fs.unlink(tmpPath);
         } catch {
            // temp file may not exist; cleanup must not mask the original error
         }
         throw e;
      } finally {
         activeTemporaryPaths.delete(tmpPath);
      }
   })();
}

/**
 * Serialize JSON and replace the destination using a temporary file synchronously.
 *
 * @throws {Error} If the JSON contains a non-finite number.
 * @throws {TypeError} If JSON serialization encounters a cycle or a BigInt.
 * @throws If a `toJSON` method throws, temporary path reservation fails, or writing
 * or renaming the temporary file fails.
 */
export function writeJSONFileSync(
   path: string,
   json: Record<string, any>,
   format?: number,
): void {
   const logger = getLogger();
   logger?.tInfo(tag('writeJSONFileSync'), `Sync writing JSON file to ${path}`);
   const data = JSON.stringify(json, assertFiniteNumberInTraversal, format);
   const tmpPath = reserveTemporaryPath(path);
   try {
      fs.writeTextFileSync(tmpPath, data);
      fs.renameSync(tmpPath, path);
   } catch (e) {
      try {
         fs.unlinkSync(tmpPath);
      } catch {
         // temp file may not exist if write failed early
      }
      throw e;
   } finally {
      activeTemporaryPaths.delete(tmpPath);
   }
}
