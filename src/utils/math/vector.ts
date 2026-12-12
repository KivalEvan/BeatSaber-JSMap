// deno-lint-ignore-file no-explicit-any
import type {
   Vector2,
   Vector2Object,
   Vector3,
   Vector3Object,
   Vector4,
   Vector4Object,
} from '../../types/vector.ts';
import { lerp, nearEqual } from './helpers.ts';

type VectorObject =
   | Partial<Vector2Object>
   | Partial<Vector3Object>
   | Partial<Vector4Object>;

/**
 * Check if value is `Vector2`
 *
 * @example
 * ```ts
 * import { isVector2 } from '@kvl/bsmap/utils/math';
 *
 * const coordinates: unknown = JSON.parse('[1, 2]');
 * if (isVector2(coordinates)) {
 *    const x = coordinates[0]; // number
 * }
 * ```
 */
export function isVector2(obj: unknown): obj is Vector2 {
   return (
      Array.isArray(obj) &&
      obj.length === 2 &&
      obj.every((n) => typeof n === 'number')
   );
}

/**
 * Check if value is `Vector3`
 *
 * @example
 * ```ts
 * import { isVector3 } from '@kvl/bsmap/utils/math';
 *
 * const coordinates: unknown = JSON.parse('[1, 2, 3]');
 * if (isVector3(coordinates)) {
 *    const x = coordinates[0]; // number
 * }
 * ```
 */
export function isVector3(obj: unknown): obj is Vector3 {
   return (
      Array.isArray(obj) &&
      obj.length === 3 &&
      obj.every((n) => typeof n === 'number')
   );
}

/**
 * Check if value is `Vector4`
 *
 * @example
 * ```ts
 * import { isVector4 } from '@kvl/bsmap/utils/math';
 *
 * const coordinates: unknown = JSON.parse('[1, 2, 3, 4]');
 * if (isVector4(coordinates)) {
 *    const x = coordinates[0]; // number
 * }
 * ```
 */
export function isVector4(obj: unknown): obj is Vector4 {
   return (
      Array.isArray(obj) &&
      obj.length === 4 &&
      obj.every((n) => typeof n === 'number')
   );
}

type VectorArgument = Vector2 | Vector3 | Vector4 | number[];
function vectorImpl<TArgs extends any[]>(
   operation: (v: number, value: number, ...args: TArgs) => number,
) {
   return function <
      T extends VectorArgument,
      TValue extends number | VectorArgument | VectorObject,
   >(vec?: T, value?: TValue, ...args: TArgs) {
      if (!vec) return vec;
      if (typeof value === 'number') {
         const length = vec.length;
         const result = new Array<number>(length);
         for (let i = 0; i < length; i++) {
            if (i in vec) {
               result[i] = operation(vec[i], value, ...args);
            }
         }
         return result as T;
      }
      vec = [...vec];
      if (value) {
         if (Array.isArray(value)) {
            for (let i = 0; i < vec.length; i++) {
               if (typeof value[i] === 'number') {
                  vec[i] = operation(vec[i], value[i], ...args);
               }
            }
         } else {
            switch (vec.length) {
               case 4: {
                  vec[3] = operation(
                     vec[3],
                     (value as Vector4Object).w ?? 0,
                     ...args,
                  );
               }
               /* falls through */
               case 3: {
                  vec[2] = operation(
                     vec[2],
                     (value as Vector4Object).z ?? 0,
                     ...args,
                  );
               }
               /* falls through */
               case 2: {
                  vec[1] = operation(
                     vec[1],
                     (value as Vector4Object).y ?? 0,
                     ...args,
                  );
                  vec[0] = operation(
                     vec[0],
                     (value as Vector4Object).x ?? 0,
                     ...args,
                  );
               }
            }
         }
      }
      return vec;
   };
}

/**
 * @example
 * ```ts
 * import { vectorAdd } from '@kvl/bsmap/utils/math';
 *
 * vectorAdd([1, 2], [3, 4]); // [4, 6]
 * ```
 */
export function vectorAdd<T extends VectorArgument | undefined>(
   vec: T,
   value?: number | number[],
): T;
export function vectorAdd(vec?: Vector2, value?: VectorObject): Vector2;
export function vectorAdd(vec?: Vector3, value?: VectorObject): Vector3;
export function vectorAdd(vec?: Vector4, value?: VectorObject): Vector4;
export function vectorAdd<T extends VectorArgument>(
   vec?: T,
   value?: number | T | VectorObject,
): T | undefined {
   return vectorImpl((x, n) => x + n)(vec, value);
}

/**
 * @example
 * ```ts
 * import { vectorSub } from '@kvl/bsmap/utils/math';
 *
 * vectorSub([4, 6], [1, 2]); // [3, 4]
 * ```
 */
export function vectorSub<T extends VectorArgument | undefined>(
   vec: T,
   value?: number | number[],
): T;
export function vectorSub(vec?: Vector2, value?: VectorObject): Vector2;
export function vectorSub(vec?: Vector3, value?: VectorObject): Vector3;
export function vectorSub(vec?: Vector4, value?: VectorObject): Vector4;
export function vectorSub<T extends VectorArgument>(
   vec?: T,
   value?: number | T | VectorObject,
): T | undefined {
   return vectorImpl((x, n) => x - n)(vec, value);
}

/**
 * @example
 * ```ts
 * import { vectorMul } from '@kvl/bsmap/utils/math';
 *
 * vectorMul([1, 2], 3); // [3, 6]
 * ```
 */
export function vectorMul<T extends VectorArgument | undefined>(
   vec: T,
   value?: number | number[],
): T;
export function vectorMul(vec?: Vector2, value?: VectorObject): Vector2;
export function vectorMul(vec?: Vector3, value?: VectorObject): Vector3;
export function vectorMul(vec?: Vector4, value?: VectorObject): Vector4;
export function vectorMul<T extends VectorArgument>(
   vec?: T,
   value?: number | T | VectorObject,
): T | undefined {
   return vectorImpl((x, n) => (n ? x * n : x))(vec, value);
}

/**
 * @example
 * ```ts
 * import { vectorDiv } from '@kvl/bsmap/utils/math';
 *
 * vectorDiv([6, 9], 3); // [2, 3]
 * ```
 */
export function vectorDiv<T extends VectorArgument | undefined>(
   vec: T,
   value?: number | number[],
): T;
export function vectorDiv(vec?: Vector2, value?: VectorObject): Vector2;
export function vectorDiv(vec?: Vector3, value?: VectorObject): Vector3;
export function vectorDiv(vec?: Vector4, value?: VectorObject): Vector4;
export function vectorDiv<T extends VectorArgument>(
   vec?: T,
   value?: number | T | VectorObject,
): T | undefined {
   return vectorImpl((x, n) => (n ? x / n : x))(vec, value);
}

/**
 * @example
 * ```ts
 * import { lerpVector } from '@kvl/bsmap/utils/math';
 *
 * lerpVector(0.5, [0, 2], [2, 4]); // [1, 3]
 * ```
 */
export function lerpVector<T extends VectorArgument | undefined>(
   alpha: number,
   vec: T,
   value?: number[],
): T;
export function lerpVector(
   valpha: number,
   ec?: Vector2,
   value?: VectorObject,
): Vector2;
export function lerpVector(
   alpha: number,
   vec?: Vector3,
   value?: VectorObject,
): Vector3;
export function lerpVector(
   alpha: number,
   vec?: Vector4,
   value?: VectorObject,
): Vector4;
export function lerpVector<T extends VectorArgument>(
   alpha: number,
   vec?: T,
   value?: T | VectorObject,
): T | undefined {
   return vectorImpl<[number]>((x, n, alpha) => lerp(alpha, x, n))(
      vec,
      value,
      alpha,
   );
}

/**
 * @example
 * ```ts
 * import { vectorDistance } from '@kvl/bsmap/utils/math';
 *
 * vectorDistance([0, 0], [3, 4]); // 5
 * ```
 */
export function vectorDistance<T extends VectorArgument>(v1: T, v2: T): number {
   let acc = 0;
   for (let i = 0; i < v1.length; i++) {
      const difference = typeof v2[i] === 'number' ? v1[i] - v2[i] : v1[i];
      const x = difference ** 2;
      acc += x;
   }
   return Math.sqrt(acc);
}

/**
 * @example
 * ```ts
 * import { vectorIsVertical } from '@kvl/bsmap/utils/math';
 *
 * vectorIsVertical([1, 0], [1, 2]); // true
 * ```
 */
export function vectorIsVertical<T extends VectorArgument>(
   v1: T,
   v2: T,
   epsilon = 0.001,
): boolean {
   const dX = typeof v2[0] === 'number' ? v1[0] - v2[0] : v1[0];
   return Math.abs(dX) <= epsilon;
}

/**
 * @example
 * ```ts
 * import { vectorIsHorizontal } from '@kvl/bsmap/utils/math';
 *
 * vectorIsHorizontal([0, 1], [2, 1]); // true
 * ```
 */
export function vectorIsHorizontal<T extends VectorArgument>(
   v1: T,
   v2: T,
   epsilon = 0.001,
): boolean {
   const dY = typeof v2[1] === 'number' ? v1[1] - v2[1] : v1[1];
   return Math.abs(dY) <= epsilon;
}

/**
 * @example
 * ```ts
 * import { vectorIsDiagonal } from '@kvl/bsmap/utils/math';
 *
 * vectorIsDiagonal([0, 0], [2, 2]); // true
 * ```
 */
export function vectorIsDiagonal<T extends VectorArgument>(
   v1: T,
   v2: T,
   epsilon = 0.001,
): boolean {
   const dX = typeof v2[0] === 'number' ? v1[0] - v2[0] : v1[0];
   const dY = typeof v2[1] === 'number' ? v1[1] - v2[1] : v1[1];
   return nearEqual(Math.abs(dX), Math.abs(dY), epsilon);
}

/**
 * @example
 * ```ts
 * import { vectorMagnitude } from '@kvl/bsmap/utils/math';
 *
 * vectorMagnitude([3, 4]); // 5
 * ```
 */
export function vectorMagnitude(vec: number[]): number {
   let sum = 0;
   for (let i = 0; i < vec.length; i++) {
      sum += vec[i] * vec[i];
   }
   return Math.sqrt(sum);
}

/**
 * @example
 * ```ts
 * import { vectorNormalize } from '@kvl/bsmap/utils/math';
 *
 * vectorNormalize([3, 4]); // [0.6, 0.8]
 * ```
 */
export function vectorNormalize<T extends number[]>(vec: T): T {
   return vectorDiv(vec, vectorMagnitude(vec));
}

/**
 * @example
 * ```ts
 * import { vectorEqual } from '@kvl/bsmap/utils/math';
 *
 * vectorEqual([1, 2], [1, 2]); // true
 * ```
 */
export function vectorEqual<T extends VectorArgument>(v1: T, v2: T): boolean {
   if (v1.length !== v2.length) return false;
   for (let i = 0; i < v1.length; i++) {
      if (v1[i] !== v2[i]) return false;
   }
   return true;
}

/**
 * @example
 * ```ts
 * import { vectorNearEqual } from '@kvl/bsmap/utils/math';
 *
 * vectorNearEqual([1, 2], [1, 2.001], 0.01); // true
 * ```
 */
export function vectorNearEqual<T extends VectorArgument>(
   v1: T,
   v2: T,
   tolerance = 0.001,
): boolean {
   if (v1.length !== v2.length) return false;
   for (let i = 0; i < v1.length; i++) {
      if (!nearEqual(v1[i], v2[i], tolerance)) return false;
   }
   return true;
}

/**
 * @example
 * ```ts
 * import { vectorDot } from '@kvl/bsmap/utils/math';
 *
 * vectorDot([1, 2], [3, 4]); // 11
 * ```
 */
export function vectorDot<T extends VectorArgument>(v1: T, v2: T): number {
   let acc = 0;
   for (let i = 0; i < v1.length; i++) {
      acc += v1[i] * v2[i];
   }
   return acc;
}

/**
 * @example
 * ```ts
 * import { vectorCross } from '@kvl/bsmap/utils/math';
 *
 * vectorCross([1, 0, 0], [0, 1, 0]); // [0, 0, 1]
 * ```
 */
export function vectorCross(v1: Vector3, v2: Vector3): Vector3 {
   return [
      v1[1] * v2[2] - v1[2] * v2[1],
      v1[2] * v2[0] - v1[0] * v2[2],
      v1[0] * v2[1] - v1[1] * v2[0],
   ];
}

/**
 * @example
 * ```ts
 * import { vector2Rotate } from '@kvl/bsmap/utils/math';
 *
 * const rotated = vector2Rotate([1, 0], Math.PI / 2);
 * ```
 */
export function vector2Rotate(v: Vector2, theta: number): Vector2 {
   const c = Math.cos(theta);
   const s = Math.sin(theta);
   return [v[0] * c - v[1] * s, v[0] * s + v[1] * c];
}

/**
 * @example
 * ```ts
 * import { vector3RotateX } from '@kvl/bsmap/utils/math';
 *
 * const rotated = vector3RotateX([0, 1, 0], Math.PI / 2);
 * ```
 */
export function vector3RotateX(v: Vector3, theta: number): Vector3 {
   const c = Math.cos(theta);
   const s = Math.sin(theta);
   return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
}

/**
 * @example
 * ```ts
 * import { vector3RotateY } from '@kvl/bsmap/utils/math';
 *
 * const rotated = vector3RotateY([1, 0, 0], Math.PI / 2);
 * ```
 */
export function vector3RotateY(v: Vector3, theta: number): Vector3 {
   const c = Math.cos(theta);
   const s = Math.sin(theta);
   return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
}

/**
 * @example
 * ```ts
 * import { vector3RotateZ } from '@kvl/bsmap/utils/math';
 *
 * const rotated = vector3RotateZ([1, 0, 0], Math.PI / 2);
 * ```
 */
export function vector3RotateZ(v: Vector3, theta: number): Vector3 {
   const c = Math.cos(theta);
   const s = Math.sin(theta);
   return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
}
