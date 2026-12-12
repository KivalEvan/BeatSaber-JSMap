import type { IWrapBaseSlider } from '../../schema/wrapper/types/baseSlider.ts';
import type { IWrapGridObject } from '../../schema/wrapper/types/gridObject.ts';
import type { GetPositionFn } from '../../schema/shared/types/functions.ts';
import type { Vector2 } from '../../../types/vector.ts';
import {
   vectorDistance,
   vectorIsDiagonal,
   vectorIsHorizontal,
   vectorIsVertical,
} from '../../../utils/math/vector.ts';

/**
 * Get standardized grid position.
 *
 * @example
 * ```ts
 * import { resolveGridPosition, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ posX: 1, posY: 2 });
 * resolveGridPosition(note); // [1, 2]
 * ```
 */
export function resolveGridPosition<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(object: T): Vector2 {
   return [object.posX, object.posY];
}
/**
 * Get standardized grid tail position.
 *
 * @example
 * ```ts
 * import { resolveGridTailPosition, wrapper } from '@kvl/bsmap';
 *
 * const arc = wrapper.createArc({ tailPosX: 3, tailPosY: 1 });
 * resolveGridTailPosition(arc); // [3, 1]
 * ```
 */
export function resolveGridTailPosition<
   T extends Pick<IWrapBaseSlider, 'tailPosX' | 'tailPosY'>,
>(object: T): Vector2 {
   return [object.tailPosX, object.tailPosY];
}
/**
 * Get standardized grid distance.
 *
 * @example
 * ```ts
 * import { resolveGridDistance, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 3, posY: 0 });
 * resolveGridDistance(first, second); // 3
 * ```
 */
export function resolveGridDistance<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, fn?: GetPositionFn<T>): number {
   const v1 = fn?.(o1) ?? resolveGridPosition(o1);
   const v2 = fn?.(o2) ?? resolveGridPosition(o2);
   return vectorDistance(v1, v2);
}

/**
 * Check if two objects are in horizontal alignment.
 *
 * @example
 * ```ts
 * import { isHorizontal, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 1 });
 * const second = wrapper.createColorNote({ posX: 2, posY: 1 });
 * isHorizontal(first, second); // true
 * ```
 */
export function isHorizontal<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, epsilon = 0.001, fn?: GetPositionFn<T>): boolean {
   const v1 = fn?.(o1) ?? resolveGridPosition(o1);
   const v2 = fn?.(o2) ?? resolveGridPosition(o2);
   return vectorIsHorizontal(v1, v2, epsilon);
}
/**
 * Check if two objects are in vertical alignment.
 *
 * @example
 * ```ts
 * import { isVertical, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 1, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 1, posY: 2 });
 * isVertical(first, second); // true
 * ```
 */
export function isVertical<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, epsilon = 0.001, fn?: GetPositionFn<T>): boolean {
   const v1 = fn?.(o1) ?? resolveGridPosition(o1);
   const v2 = fn?.(o2) ?? resolveGridPosition(o2);
   return vectorIsVertical(v1, v2, epsilon);
}
/**
 * Check if two objects are in diagonal alignment.
 *
 * @example
 * ```ts
 * import { isDiagonal, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 1, posY: 1 });
 * isDiagonal(first, second); // true
 * ```
 */
export function isDiagonal<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, epsilon = 0.001, fn?: GetPositionFn<T>): boolean {
   const v1 = fn?.(o1) ?? resolveGridPosition(o1);
   const v2 = fn?.(o2) ?? resolveGridPosition(o2);
   return vectorIsDiagonal(v1, v2, epsilon);
}
/**
 * Check if two objects are inline.
 *
 * @example
 * ```ts
 * import { isInline, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 1, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 1, posY: 0 });
 * isInline(first, second); // true
 * ```
 */
export function isInline<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, lapping = 0.5, fn?: GetPositionFn<T>): boolean {
   return resolveGridDistance(o1, o2, fn) <= lapping;
}
/**
 * Check if two objects are adjacent.
 *
 * @example
 * ```ts
 * import { isAdjacent, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 1, posY: 0 });
 * isAdjacent(first, second); // true
 * ```
 */
export function isAdjacent<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, epsilon = 0.001, fn?: GetPositionFn<T>): boolean {
   const distance = resolveGridDistance(o1, o2, fn);
   return distance > (0.5 - epsilon) && distance < (1 + epsilon);
}
/**
 * Check if two objects form a "window".
 *
 * @example
 * ```ts
 * import { isWindow, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 2, posY: 0 });
 * isWindow(first, second); // true
 * ```
 */
export function isWindow<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, distance = 1.8, fn?: GetPositionFn<T>): boolean {
   return resolveGridDistance(o1, o2, fn) > distance;
}
/**
 * Check if two objects form a "slanted window".
 *
 * @example
 * ```ts
 * import { isSlantedWindow, wrapper } from '@kvl/bsmap';
 *
 * const first = wrapper.createColorNote({ posX: 0, posY: 0 });
 * const second = wrapper.createColorNote({ posX: 2, posY: 1 });
 * isSlantedWindow(first, second); // true
 * ```
 */
export function isSlantedWindow<
   T extends Pick<IWrapGridObject, 'posX' | 'posY'>,
>(o1: T, o2: T, fn?: GetPositionFn<T>): boolean {
   return (
      isWindow(o1, o2, 1.8, fn) &&
      !isDiagonal(o1, o2, 0.001, fn) &&
      !isHorizontal(o1, o2, 0.001, fn) &&
      !isVertical(o1, o2, 0.001, fn)
   );
}

/**
 * Mirror a coordinate across a grid of the given width.
 *
 * @example
 * ```ts
 * import { mirrorCoordinate, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ posX: 0 });
 * mirrorCoordinate(note.posX, 4); // 3
 * ```
 */
export function mirrorCoordinate(x: number, axis: number): number {
   return axis - 1 - x;
}
