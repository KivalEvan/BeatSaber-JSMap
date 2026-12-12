/**
 * Check if string is valid hexadecimal.
 *
 * @example
 * ```ts
 * import { isHex } from '@kvl/bsmap/utils/misc';
 *
 * isHex('00ff'); // true
 * ```
 */
export function isHex(hex: string): boolean {
   return /^[a-fA-F0-9]+$/g.test(hex);
}

/**
 * Convert hexadecimal to decimal.
 *
 * @example
 * ```ts
 * import { hexToDec } from '@kvl/bsmap/utils/misc';
 *
 * hexToDec('ff'); // 255
 * ```
 */
export function hexToDec(hex: string): number {
   return parseInt(hex, 16);
}

/**
 * Convert decimal to hexadecimal.
 *
 * @example
 * ```ts
 * import { decToHex } from '@kvl/bsmap/utils/misc';
 *
 * decToHex(255); // 'ff'
 * ```
 */
export function decToHex(val: number): string {
   const hex = val.toString(16);
   return hex;
}

/**
 * Bitmask boolean helper.
 *
 * @example
 * ```ts
 * import { hasFlag } from '@kvl/bsmap/utils/misc';
 *
 * hasFlag(0b101, 0b001); // true
 * ```
 */
export function hasFlag(val: number, flag: number): boolean {
   return (val & flag) === flag;
}
