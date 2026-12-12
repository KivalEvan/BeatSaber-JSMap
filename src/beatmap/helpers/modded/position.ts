import type { ICustomDataNote } from '../../schema/wrapper/types/custom/note.ts';
import type { ICustomDataSlider } from '../../schema/wrapper/types/custom/slider.ts';
import type { Vector2 } from '../../../types/vector.ts';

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
