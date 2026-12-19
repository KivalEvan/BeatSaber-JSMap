// deno-lint-ignore-file no-explicit-any
import type { BeatmapFileType } from '../schema/shared/types/schema.ts';
import type { Version } from '../schema/shared/types/version.ts';
import { hasOwn } from '../../utils/misc/_hasOwn.ts';

/**
 * Get implicit version based on beatmap type.
 *
 * The implicit version is used when the version is not specified
 * in the beatmap due to certain issues related within time period.
 *
 * @example
 * ```ts
 * import { implicitVersion } from '@kvl/bsmap';
 * implicitVersion('difficulty'); // '2.0.0'
 * ```
 */
export function implicitVersion(type: BeatmapFileType): Version {
   switch (type) {
      case 'info':
      case 'difficulty':
         return '2.0.0';
      default:
         return '4.0.0';
   }
}

/**
 * Get beatmap version from JSON.
 *
 * @returns `undefined` when no version key is present. Otherwise, the raw version
 * value is returned without validation. Callers must check that it is a well-formed
 * version string with `parseMajorVersion` before use.
 *
 * @example
 * ```ts
 * import { retrieveVersion } from '@kvl/bsmap';
 * retrieveVersion({ version: '3.3.0' }); // '3.3.0'
 * ```
 */
export function retrieveVersion<T extends Record<string, any>>(
   json: T,
): unknown {
   if (hasOwn(json, '_version')) return json._version;
   if (hasOwn(json, 'version')) return json.version;
   return undefined;
}

/**
 * @internal Detect formats without a version field before falling back to the implicit version.
 *
 * @throws {TypeError} If the selected version property is present but explicitly set to
 * `undefined`.
 */
export function detectVersion(type: BeatmapFileType, json: object): unknown {
   const version = retrieveVersion(json);
   if (version !== undefined) return version;
   if (hasOwn(json, '_version') || hasOwn(json, 'version')) {
      throw new TypeError(`Malformed ${type} beatmap version undefined: expected a version string`);
   }
   // Legacy Info has no version field. Its required keys identify the format.
   if (type === 'info' && hasOwn(json, 'songName') && hasOwn(json, 'difficultyLevels')) {
      return '1.0.0';
   }
}

// matches `System.Version` grammar: two to four dot-separated unsigned decimal parts
const versionPattern = /^\d+(?:\.\d+){1,3}$/;

/** Maximum accepted part value; each part must fit a signed 32-bit nonnegative integer. */
const maxPartValue = 2147483647;

/**
 * Parse a beatmap version string into its major version number.
 *
 * Mirrors the game's version handling: malformed strings are rejected instead of truncated.
 *
 * @example
 * ```ts
 * import { parseMajorVersion } from '@kvl/bsmap';
 * parseMajorVersion('2.6.0'); // 2
 * parseMajorVersion('2'); // undefined
 * parseMajorVersion('2147483648.0'); // undefined
 * parseMajorVersion('2junk'); // undefined
 * ```
 *
 * @returns Major version number, or `undefined` if the string is malformed
 */
export function parseMajorVersion(version: string): number | undefined {
   if (!versionPattern.test(version)) {
      return undefined;
   }
   const parts = version.split('.');
   for (let i = 0; i < parts.length; i++) {
      const significantDigits = parts[i].replace(/^0+/, '') || '0';
      if (
         significantDigits.length > 10 ||
         Number(significantDigits) > maxPartValue
      ) {
         return undefined;
      }
   }
   return parseInt(parts[0], 10);
}

/**
 * Check whether a major version has a known schema.
 * V3 lighting is embedded in a difficulty. Only v4 has built-in standalone file handlers.
 *
 * @param type Beatmap file type
 * @param major Major version number; must be an integer
 *
 * @example
 * ```ts
 * import { isSupportedMajorVersion } from '@kvl/bsmap';
 * isSupportedMajorVersion('lightshow', 4); // true
 * ```
 */
export function isSupportedMajorVersion(
   type: BeatmapFileType,
   major: number,
): boolean {
   if (!Number.isInteger(major)) {
      return false;
   }
   switch (type) {
      case 'info':
         return major === 1 || major === 2 || major === 4;
      case 'audioData':
         return major === 2 || major === 4;
      case 'difficulty':
         return major >= 1 && major <= 4;
      case 'lightshow':
         return major === 4;
   }
}

/**
 * Compare version between two versions.
 *
 * @returns -1 if current version is lower, 1 if higher, 0 if equal
 *
 * @example
 * ```ts
 * import { compareVersion } from '@kvl/bsmap';
 * compareVersion('3.3.0', '4.0.0'); // -1
 * ```
 */
export function compareVersion(
   current: Version,
   compareTo: Version,
): -1 | 0 | 1 {
   const verCurrent = current.split('.');
   const verCompareTo = compareTo.split('.');
   for (let i = 0; i < verCurrent.length; i++) {
      const currentPart = parseInt(verCurrent[i]);
      const comparePart = parseInt(verCompareTo[i]);
      if (currentPart < comparePart) {
         return -1;
      }
      if (currentPart > comparePart) {
         return 1;
      }
   }
   return 0;
}
