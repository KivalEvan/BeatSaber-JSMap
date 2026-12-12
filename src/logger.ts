import { Logger } from './_logger.ts';

export { Logger };

let _logger: Logger | null = null;

/**
 * Retrieves the global logging instance used across the module, or `null` before setup.
 *
 * @example
 * ```ts
 * import { getLogger } from '@kvl/bsmap';
 * getLogger()?.info('Map loaded');
 * ```
 */
export function getLogger(): Logger | null {
   return _logger;
}

/**
 * Enables logs for the library when called.
 * Call this at the top of your execution stack to output logs to console.
 *
 * @param newLogger A new logger object to optionally replace the global instance.
 *
 * @example
 * ```ts
 * import { setupLogger } from '@kvl/bsmap';
 * setupLogger();
 * ```
 */
export function setupLogger(newLogger?: Logger) {
   if (newLogger) {
      _logger = newLogger;
   } else {
      _logger = new Logger();
   }
}
