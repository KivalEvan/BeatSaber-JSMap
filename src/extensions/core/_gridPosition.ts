import { LINE_COUNT } from '../../beatmap/misc/remaps.ts';
import type { GetPositionFn } from '../../beatmap/schema/shared/types/functions.ts';
import type { IWrapGridObject } from '../../beatmap/schema/wrapper/types/gridObject.ts';
import type { Vector2 } from '../../types/vector.ts';

export function beatwallsPosition(object: IWrapGridObject, obstacle = false): Vector2 {
   return [object.posX - LINE_COUNT / 2, obstacle ? object.posY - 0.5 : object.posY];
}

export function resolvePosition<T extends IWrapGridObject>(
   object: T,
   fn?: GetPositionFn<T>,
): Vector2 {
   const positioned = object as T & { getPosition?: (fn?: GetPositionFn<T>) => Vector2 };
   if (typeof positioned.getPosition === 'function') return positioned.getPosition(fn);

   // Plain obstacles are identified by their wrapper fields.
   return fn?.(object) ?? beatwallsPosition(
      object,
      'width' in object && 'height' in object && 'duration' in object,
   );
}
