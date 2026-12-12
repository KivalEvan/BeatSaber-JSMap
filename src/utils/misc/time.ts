/**
 * Convert number value of second to MM:SS string.
 *
 * @example
 * ```ts
 * import { secToMmss } from '@kvl/bsmap/utils/misc';
 *
 * secToMmss(75); // '1:15'
 * ```
 */
export function secToMmss(seconds: number): string {
   if (!seconds) {
      return '0:00';
   }
   const numr = Math.floor(seconds);
   const temp = numr / 60;
   const min = temp < 0 ? `-${Math.ceil(temp).toString()}` : Math.floor(temp).toString();
   const sec = Math.abs(numr % 60)
      .toString()
      .padStart(2, '0');
   return `${min}:${sec}`;
}

/**
 * Convert number value of minute to HH:MM:SS string.
 *
 * @example
 * ```ts
 * import { minToHhmmss } from '@kvl/bsmap/utils/misc';
 *
 * minToHhmmss(62.5); // '1:02:30'
 * ```
 */
export function minToHhmmss(minutes: number): string {
   if (!minutes) {
      return '0:00:00';
   }
   const sec = Math.abs(Math.round((minutes * 60) % 60))
      .toString()
      .padStart(2, '0');
   return `${secToMmss(minutes > 0 ? Math.floor(minutes) : Math.ceil(minutes))}:${sec}`;
}

/**
 * Convert number value of second to MM:SS.SSS string.
 *
 * @example
 * ```ts
 * import { secToMmssms } from '@kvl/bsmap/utils/misc';
 *
 * secToMmssms(75.25); // '1:15.250'
 * ```
 */
export function secToMmssms(seconds: number): string {
   if (!seconds) {
      return '0:00.000';
   }
   const dec = (seconds % 1).toString().split('.')[1]?.padEnd(3, '0').slice(0, 3) || '000';
   return `${secToMmss(seconds > 0 ? Math.floor(seconds) : Math.ceil(seconds))}.${dec}`;
}

/**
 * Convert MM:SS string to number value of second.
 *
 * @example
 * ```ts
 * import { mmssToSec } from '@kvl/bsmap/utils/misc';
 *
 * mmssToSec('1:15'); // 75
 * ```
 */
export function mmssToSec(mmss: string): number {
   const separator = mmss.indexOf(':');
   const m = Math.abs(parseInt(separator === -1 ? mmss : mmss.slice(0, separator)));
   const s = separator === -1 ? Number.NaN : Math.abs(parseInt(mmss.slice(separator + 1)));
   const sign = mmss.trim().startsWith('-');
   return (sign ? -1 : 1) * (m * 60 + s);
}
