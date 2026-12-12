import type { Vector3 } from '../../types/vector.ts';

/**
 * Convert radians to degrees.
 *
 * @example
 * ```ts
 * import { radToDeg } from '@kvl/bsmap/utils/math';
 *
 * radToDeg(Math.PI); // 180
 * ```
 */
export function radToDeg(rad: number): number {
   return rad * (180 / Math.PI);
}

/**
 * Convert degrees to radians.
 *
 * @example
 * ```ts
 * import { degToRad } from '@kvl/bsmap/utils/math';
 *
 * degToRad(180); // Math.PI
 * ```
 */
export function degToRad(deg: number): number {
   return deg * (Math.PI / 180);
}

/**
 * Convert cartesian coordinates to spherical coordinates.
 *
 * Return `[radius, theta, phi]`.
 *
 * @example
 * ```ts
 * import { cartesianCoordToSphericalCoord } from '@kvl/bsmap/utils/math';
 *
 * cartesianCoordToSphericalCoord(1, 0, 0); // [1, Math.PI / 2, 0]
 * ```
 */
export function cartesianCoordToSphericalCoord(
   x: number,
   y: number,
   z: number,
): Vector3 {
   const radius = Math.sqrt(Math.pow(x, 2) + Math.pow(y, 2) + Math.pow(z, 2));
   return [
      radius,
      Math.acos(z / radius),
      (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI),
   ];
}

/**
 * Convert spherical coordinates to cartesian coordinates.
 *
 * Return `[x, y, z]`
 *
 * @example
 * ```ts
 * import { sphericalCoordToCartesianCoord } from '@kvl/bsmap/utils/math';
 *
 * sphericalCoordToCartesianCoord(1, 0, 0); // [0, 0, 1]
 * ```
 */
export function sphericalCoordToCartesianCoord(
   radius: number,
   theta: number,
   phi: number,
): Vector3 {
   return [
      radius * Math.sin(theta) * Math.cos(phi),
      radius * Math.sin(theta) * Math.sin(phi),
      radius * Math.cos(theta),
   ];
}
