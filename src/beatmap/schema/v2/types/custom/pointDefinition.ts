import type { ColorArray } from '../../../../../types/colors.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';
import type {
   FloatPointDefinition,
   Vector3PointDefinition,
   Vector4PointDefinition,
} from '../../../shared/types/custom/heck.ts';

/**
 * Named v2 point definition. Events reference it by `_name`.
 *
 * @example
 * ```ts
 * const fade: IPointDefinition = { _name: 'fade', _points: [[0, 0], [1, 1]] };
 * ```
 */
export interface IPointDefinition {
   _name: string;
   _points:
      | [number]
      | Vector2
      | Vector3
      | ColorArray
      | FloatPointDefinition
      | Vector3PointDefinition
      | Vector4PointDefinition;
}
