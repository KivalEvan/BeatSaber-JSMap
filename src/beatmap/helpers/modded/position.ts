import type { ICustomDataNote } from '../../schema/wrapper/types/custom/note.ts';
import type { ICustomDataSlider } from '../../schema/wrapper/types/custom/slider.ts';
import type { IWrapGridObject } from '../../schema/wrapper/types/gridObject.ts';
import type { Vector2 } from '../../../types/vector.ts';
import { beatwallsPosition } from './_position.ts';

/**
 * Resolve a wrapper object's position in Beatwalls coordinates for comparisons.
 * Prefer v3 `coordinates` over v2 `_position`. Missing axes use the centered grid
 * position, including the half-unit Y adjustment for obstacles.
 *
 * @example
 * ```ts
 * import { resolveGridDistance, resolveNoodleExtensionsPosition, wrapper } from '@kvl/bsmap';
 *
 * const a = wrapper.createColorNote({ posX: 1, customData: { _position: [0, 0] } });
 * const b = wrapper.createColorNote({ posX: 2, posY: 0 });
 * resolveGridDistance(a, b, resolveNoodleExtensionsPosition); // 0
 * ```
 */
export function resolveNoodleExtensionsPosition(
   object: Pick<IWrapGridObject, 'posX' | 'posY' | 'customData'>,
): Vector2 {
   const { coordinates, _position } = object.customData;
   const position = Array.isArray(coordinates) ? coordinates : _position;
   const result = beatwallsPosition(object);
   if (Array.isArray(position)) {
      if (typeof position[0] === 'number') result[0] = position[0];
      if (typeof position[1] === 'number') result[1] = position[1];
   }
   return result;
}

function completePosition(position: unknown): Vector2 | null {
   return Array.isArray(position) && typeof position[0] === 'number' &&
         typeof position[1] === 'number'
      ? [position[0], position[1]]
      : null;
}

/**
 * Get the v2 Noodle position when both axes are present. Otherwise return `null`.
 *
 * @example
 * ```ts
 * import { getNoodleExtensionsPositionV2 } from '@kvl/bsmap';
 *
 * console.log(getNoodleExtensionsPositionV2({ customData: { _position: [1, 2] } })); // [ 1, 2 ]
 * ```
 */
export function getNoodleExtensionsPositionV2<
   T extends { customData: Pick<ICustomDataNote, '_position'> },
>(data: T): Vector2 | null {
   return completePosition(data.customData._position);
}

/**
 * Get the v3 Noodle position when both axes are present. Otherwise return `null`.
 *
 * @example
 * ```ts
 * import { getNoodleExtensionsPositionV3 } from '@kvl/bsmap';
 *
 * console.log(getNoodleExtensionsPositionV3({ customData: { coordinates: [1, 2] } })); // [ 1, 2 ]
 * ```
 */
export function getNoodleExtensionsPositionV3<
   T extends { customData: Pick<ICustomDataNote, 'coordinates'> },
>(data: T): Vector2 | null {
   return completePosition(data.customData.coordinates);
}

/**
 * Get the v3 Noodle tail position when both axes are present. Otherwise return `null`.
 *
 * @example
 * ```ts
 * import { getNoodleExtensionsTailPositionV3 } from '@kvl/bsmap';
 *
 * console.log(getNoodleExtensionsTailPositionV3({ customData: { tailCoordinates: [1, 2] } })); // [ 1, 2 ]
 * ```
 */
export function getNoodleExtensionsTailPositionV3<
   T extends { customData: Pick<ICustomDataSlider, 'tailCoordinates'> },
>(data: T): Vector2 | null {
   return completePosition(data.customData.tailCoordinates);
}
