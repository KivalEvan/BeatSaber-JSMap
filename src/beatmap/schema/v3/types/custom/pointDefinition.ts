import type { ColorArray } from '../../../../../types/colors.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';
import type {
   FloatPointDefinition,
   Vector3PointDefinition,
   Vector4PointDefinition,
} from '../../../shared/types/custom/heck.ts';

/**
 * Named v3 point definitions. Events reference each definition by its key.
 *
 * @example
 * ```ts
 * const points: IPointDefinition = { fade: [[0, 0], [1, 1]] };
 * ```
 */
export type IPointDefinition = {
   [key: string]:
      | [number]
      | Vector2
      | Vector3
      | ColorArray
      | FloatPointDefinition
      | Vector3PointDefinition
      | Vector4PointDefinition;
};
