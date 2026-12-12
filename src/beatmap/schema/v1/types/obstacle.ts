import type { IBaseObject } from './object.ts';

/**
 * Schema for v1 `Obstacle`.
 */
export interface IObstacle extends IBaseObject {
   /**
    * Obstacle placement on column.
    * ```ts
    * 0 -> Outer Left
    * 1 -> Middle Left
    * 2 -> Middle Right
    * 3 -> Outer Right
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].PosX | PosX})
    */
   _lineIndex: number;
   /**
    * Type of obstacle.
    * ```ts
    * 0 -> Full-height Wall
    * 1 -> Crouch Wall
    * ```
    * JSMap uses Mapping Extensions encoding for other vertical bounds.
    *
    * **Type:** `i32` ({@linkcode [schema].ObstacleType | ObstacleType})
    */
   _type: number;
   /**
    * Obstacle duration in beats.
    *
    * **Type:** `f32`
    */
   _duration: number;
   /**
    * Width of obstacle.
    *
    * **Type:** `i32`
    */
   _width: number;
}
