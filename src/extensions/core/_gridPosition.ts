import { beatwallsPosition } from '../../beatmap/helpers/modded/_position.ts';
import type { GetPositionFn } from '../../beatmap/schema/shared/types/functions.ts';
import type { IWrapGridObject } from '../../beatmap/schema/wrapper/types/gridObject.ts';
import type { Vector2 } from '../../types/vector.ts';

export { beatwallsPosition };

export function resolvePosition<T extends IWrapGridObject>(
   object: T,
   fn?: GetPositionFn<T>,
): Vector2 {
   const positioned = object as T & { getPosition?: (fn?: GetPositionFn<T>) => Vector2 };
   if (typeof positioned.getPosition === 'function') return positioned.getPosition(fn);

   return fn?.(object) ?? beatwallsPosition(object);
}
