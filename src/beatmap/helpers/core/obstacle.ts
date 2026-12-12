import type { IWrapObstacle } from '../../schema/wrapper/types/obstacle.ts';

/**
 * Check if obstacle is interactive.
 *
 * @example
 * ```ts
 * import { isInteractiveObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ posX: 1, width: 1 });
 * isInteractiveObstacle(obstacle); // true
 * ```
 */
export function isInteractiveObstacle<
   T extends Pick<IWrapObstacle, 'posX' | 'width'>,
>(object: T): boolean {
   // FIXME: there are a lot more other variables
   return (
      (object.posX < 0 && object.width > 1 - object.posX) ||
      (object.posX === 0 && object.width > 1) ||
      object.posX === 1 ||
      object.posX === 2
   );
}

/**
 * Check if obstacle has zero value.
 *
 * @example
 * ```ts
 * import { isZeroValueObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ duration: 1, width: 0, height: 5 });
 * isZeroValueObstacle(obstacle); // true
 * ```
 */
export function isZeroValueObstacle<
   T extends Pick<IWrapObstacle, 'duration' | 'width' | 'height'>,
>(object: T): boolean {
   return object.duration === 0 || object.width === 0 || object.height === 0;
}
/**
 * Check if obstacle has negative value.
 *
 * @example
 * ```ts
 * import { isNegativeValueObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ posY: -1, duration: 1, width: 1, height: 5 });
 * isNegativeValueObstacle(obstacle); // true
 * ```
 */
export function isNegativeValueObstacle<
   T extends Pick<IWrapObstacle, 'posY' | 'duration' | 'width' | 'height'>,
>(object: T): boolean {
   return object.posY < 0 || object.duration < 0 || object.width < 0 || object.height < 0;
}

/**
 * Check if obstacle is full-height.
 *
 * @example
 * ```ts
 * import { isFullHeightObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ posY: 0, height: 5 });
 * isFullHeightObstacle(obstacle); // true
 * ```
 */
export function isFullHeightObstacle<
   T extends Pick<IWrapObstacle, 'posY' | 'height'>,
>(object: T): boolean {
   return object.posY === 0 && object.height === 5;
}
/**
 * Check if obstacle is crouch-height.
 *
 * @example
 * ```ts
 * import { isCrouchHeightObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ posY: 2, height: 3 });
 * isCrouchHeightObstacle(obstacle); // true
 * ```
 */
export function isCrouchHeightObstacle<
   T extends Pick<IWrapObstacle, 'posY' | 'height'>,
>(object: T): boolean {
   return object.posY === 2 && object.height === 3;
}
/**
 * Check if obstacle is bounded (within the constraints of free obstacle placement).
 *
 * @example
 * ```ts
 * import { isBoundedObstacle, wrapper } from '@kvl/bsmap';
 *
 * const obstacle = wrapper.createObstacle({ posY: 0, height: 5 });
 * isBoundedObstacle(obstacle); // true
 * ```
 */
export function isBoundedObstacle<
   T extends Pick<IWrapObstacle, 'posY' | 'height'>,
>(object: T): boolean {
   return object.posY >= 0 && object.posY <= 4 && object.height >= 1 && object.height <= 5;
}
