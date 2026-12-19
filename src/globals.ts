import { getLogger } from './logger.ts';
import { path } from './shims/path.ts';

function tag(str: string): string[] {
   return ['globals', str];
}

class Globals {
   #directory = './';

   /**
    * Default directory for file reads and writes. It starts as `./`.
    *
    * Assigning a path trims whitespace and resolves it against the current
    * working directory. A file operation's `directory` option takes precedence.
    *
    * @example
    * ```ts
    * import { globals } from '@kvl/bsmap';
    * globals.directory = './map';
    * ```
    */
   get directory(): string {
      return this.#directory;
   }
   /**
    * @throws {TypeError} If the assigned value is not a string.
    * @throws {Error} If the path shim cannot resolve the directory.
    */
   set directory(value: string) {
      const logger = getLogger();

      value = path.resolve(value.trim());
      this.#directory = value;
      logger?.tInfo(
         tag('directory'),
         `Global map directory is set to ${this.#directory}`,
      );
   }
}

/** Shared defaults for file operations. */
export const globals: Globals = /* @__PURE__ */ new Globals();
