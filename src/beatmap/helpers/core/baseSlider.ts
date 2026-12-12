import type { IWrapBaseSlider } from '../../schema/wrapper/types/baseSlider.ts';

/**
 * Check if an arc or chain tail occurs before its head.
 *
 * @example
 * ```ts
 * import { isInverseSlider, wrapper } from '@kvl/bsmap';
 *
 * const arc = wrapper.createArc({ time: 8, tailTime: 7 });
 * isInverseSlider(arc); // true
 * ```
 */
export function isInverseSlider<
   T extends Pick<IWrapBaseSlider, 'time' | 'tailTime'>,
>(object: T): boolean {
   return object.time > object.tailTime;
}
