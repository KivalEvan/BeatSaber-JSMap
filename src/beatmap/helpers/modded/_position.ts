import { LINE_COUNT } from '../../misc/remaps.ts';
import type { IWrapGridObject } from '../../schema/wrapper/types/gridObject.ts';
import type { Vector2 } from '../../../types/vector.ts';

export function beatwallsPosition(
   object: Pick<IWrapGridObject, 'posX' | 'posY'>,
   obstacle = 'width' in object && 'height' in object && 'duration' in object,
): Vector2 {
   return [object.posX - LINE_COUNT / 2, obstacle ? object.posY - 0.5 : object.posY];
}
