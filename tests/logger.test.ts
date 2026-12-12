import { assertEquals, Logger } from './deps.ts';

Deno.test('Logger levels, filtering and custom tags', () => {
   const original = {
      trace: console.trace,
      debug: console.debug,
      info: console.info,
      warn: console.warn,
      error: console.error,
   };
   const calls: unknown[][] = [];
   const methods = [
      ['trace', 'tTrace'],
      ['debug', 'tDebug'],
      ['info', 'tInfo'],
      ['warn', 'tWarn'],
      ['error', 'tError'],
   ] as const;
   try {
      for (const [method] of methods) {
         console[method] = (...args) => calls.push([method, ...args]);
      }

      const direct = new Logger();
      const logger = new Logger();
      for (const level of [0, 1, 2, 3, 4, 5] as const) {
         direct.logLevel = level;
         assertEquals(direct.logLevel, level);
         logger.setLevel(level);
         assertEquals(logger.logLevel, level);
      }

      logger.untagged = 'custom stuff';
      assertEquals(logger.untagged, 'custom stuff');
      logger.tagPrint = (tags) => tags.join(' > ');
      for (const [method, tagged] of methods) {
         calls.length = 0;
         logger[method]('plain');
         logger[tagged](['test', 'logger'], 'tagged');
         assertEquals(calls, [
            [method, 'custom stuff', 'plain'],
            [method, 'test > logger', 'tagged'],
         ]);
      }

      logger.setLevel(Logger.LogLevels.WARN);
      calls.length = 0;
      logger.info('hidden');
      logger.warn('visible');
      assertEquals(calls, [['warn', 'custom stuff', 'visible']]);
   } finally {
      Object.assign(console, original);
   }
});
