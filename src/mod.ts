/**
 * Read, edit, convert, and write Beat Saber beatmaps.
 *
 * The main entry point includes file I/O, version-independent wrappers, schemas,
 * and utilities. Use `@kvl/bsmap/schema` for schemas and wrapper factories,
 * `@kvl/bsmap/extensions/core` for class adapters, or `@kvl/bsmap/patch` for repairs.
 *
 * @example Quickstart
 * ```ts
 * import { globals, readDifficultyFileSync, wrapper, writeDifficultyFileSync } from '@kvl/bsmap';
 *
 * globals.directory = '/path/to/map';
 * const beatmap = readDifficultyFileSync('ExpertStandard.dat');
 * beatmap.difficulty.colorNotes.push(wrapper.createColorNote({ time: 4, posX: 1, color: 0 }));
 * writeDifficultyFileSync(beatmap, { filename: 'ExpertStandard-edited.dat' });
 * ```
 *
 * @module
 */

export * from './beatmap/mod.ts';
export * from './read/mod.ts';
export * from './write/mod.ts';
export * from './types/mod.ts';
export * from './utils/mod.ts';
export { getLogger, Logger, setupLogger } from './logger.ts';
export { globals } from './globals.ts';
