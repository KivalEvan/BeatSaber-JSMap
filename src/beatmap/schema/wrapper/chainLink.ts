import type { IWrapChain, IWrapChainLink } from './types/chain.ts';
import type { DeepPartial } from '../../../types/utils.ts';
import type { Vector2 } from '../../../types/vector.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { vectorAdd, vectorMagnitude, vectorSub } from '../../../utils/math/vector.ts';
import { MAX_ARRAY_LENGTH } from '../../../utils/misc/_arrayLength.ts';
import { copyCustomData } from './_copyCustomData.ts';
import { lerp, mod } from '../../../utils/math/helpers.ts';
import { degToRad, radToDeg } from '../../../utils/math/trigonometry.ts';
import { resolveGridPosition, resolveGridTailPosition } from '../../helpers/core/gridObject.ts';
import { resolveNoteAngle } from '../../helpers/core/baseNote.ts';
import { bezierQuad } from '../../../utils/math/bezier.ts';

export function createChainLink(
   data: DeepPartial<IWrapChainLink> = {},
   options?: IDeserializationOptions,
): IWrapChainLink {
   return {
      time: data.time ?? 0,
      posX: data.posX ?? 0,
      posY: data.posY ?? 0,
      color: data.color ?? 0,
      direction: data.direction ?? 0,
      angle: data.angle ?? 0,
      laneRotation: data.laneRotation ?? 0,
      chain: null,
      customData: copyCustomData(data.customData, options),
   };
}

/**
 * Create the links after the chain head. A slice count of zero or one produces no links.
 * Position and angle callbacks still run in those cases.
 *
 * @throws {RangeError} If `sliceCount` is not a nonnegative integer or the resulting
 * link count exceeds the maximum array length.
 * @throws If a supplied position or angle callback throws. The error propagates to the caller.
 */
export function createChainLinks(
   chain: IWrapChain,
   options: {
      getPosition?: (chain: IWrapChain) => Vector2;
      getTailPosition?: (chain: IWrapChain) => Vector2;
      getAngle?: (chain: IWrapChain) => number;
   },
   deserializationOptions?: IDeserializationOptions,
): IWrapChainLink[] {
   const { sliceCount } = chain;
   if (!Number.isInteger(sliceCount) || sliceCount < 0 || sliceCount - 1 > MAX_ARRAY_LENGTH) {
      throw new RangeError('Chain sliceCount must be a nonnegative integer within array limits');
   }
   const position = options.getPosition?.(chain) ?? resolveGridPosition(chain);
   const tailPosition = options.getTailPosition?.(chain) ?? resolveGridTailPosition(chain);
   const angle = options.getAngle?.(chain) ?? resolveNoteAngle(chain.direction);

   const p2: Vector2 = vectorSub(tailPosition, position);

   const controlDistance = vectorMagnitude(p2) * 0.5;
   const f = degToRad(angle - 90);
   const p1: Vector2 = [Math.cos(f) * controlDistance, Math.sin(f) * controlDistance];

   const result: IWrapChainLink[] = [];
   const linkCount = sliceCount - 1;
   for (let index = 1; index <= linkCount; index++) {
      const alpha = index / linkCount;
      let [pos, tangent] = bezierQuad([0, 0], p1, p2, alpha * chain.squish);
      pos = vectorAdd(position, pos);
      const linkTime = index === linkCount
         ? chain.tailTime
         : lerp(alpha, chain.time, chain.tailTime);
      result.push({
         time: linkTime,
         color: chain.color,
         posX: pos[0],
         posY: pos[1],
         direction: chain.direction,
         angle: mod(radToDeg(Math.atan2(tangent[1], tangent[0])), 360),
         laneRotation: chain.laneRotation,
         chain: chain,
         customData: copyCustomData({}, deserializationOptions),
      });
   }

   return result;
}
