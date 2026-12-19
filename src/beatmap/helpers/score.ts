import type { IWrapBeatmapSubset } from '../schema/wrapper/types/beatmap.ts';
import { lerp } from '../../utils/math/helpers.ts';
import { MAX_ARRAY_LENGTH } from '../../utils/misc/_arrayLength.ts';
import type { Member } from '../../types/utils.ts';

type IScoreBeatmapSubset = IWrapBeatmapSubset<
   'colorNotes' | 'arcs' | 'chains',
   | 'time'
   | 'posX'
   | 'posY'
   | 'color'
   | 'tailTime'
   | 'tailPosX'
   | 'tailPosY'
   | 'sliceCount'
>;

const INITIAL_MULTIPLIERS = [1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 4];
const MAX_MULTIPLIER = 8;

/** Scoring type of note. */
export const ScoreType = {
   NONE: 0,
   NORMAL: 1,
   ARC_HEAD: 2,
   ARC_TAIL: 3,
   CHAIN_HEAD: 4,
   CHAIN_ELEMENT: 5,
} as const;

/**
 * Score value given by each scoring type of note.
 * ```ts
 * 0 (NONE) -> 0
 * 1 (NORMAL) -> 115
 * 2 (ARC_HEAD) -> 115
 * 3 (ARC_TAIL) -> 115
 * 4 (CHAIN_HEAD) -> 85
 * 5 (CHAIN_ELEMENT) -> 20
 * ```
 */
export const ScoreValue: { readonly [key in Member<typeof ScoreType>]: number } = {
   [0]: 0,
   [1]: 115,
   [2]: 115,
   [3]: 115,
   [4]: 85,
   [5]: 20,
} as const;

/**
 * Calculate the maximum score from wrapper color notes, arcs, and chains.
 * Arc heads take priority over arc tails and chain heads at matching positions.
 * Scoring elements are ordered by beat, with color notes preceding links on a tie.
 *
 * @throws {RangeError} If a chain requires an invalid number of scoring elements.
 *
 * @example
 * ```ts
 * import { calculateScore, NoteColor, NoteDirection, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    difficulty: { colorNotes: [{ time: 1, color: NoteColor.RED, direction: NoteDirection.DOWN }] },
 * });
 * calculateScore(beatmap); // 115
 * ```
 */
export function calculateScore<T extends IScoreBeatmapSubset>(
   beatmap: T,
): number {
   const elements = createNoteElements(beatmap);
   let extraLinks = 0;
   for (const { time, tailTime, sliceCount } of beatmap.difficulty.chains) {
      if (!Number.isInteger(sliceCount) || sliceCount < 0) {
         throw new RangeError('Invalid chain sliceCount');
      }
      if (sliceCount <= 1) continue;
      const links = sliceCount - 1;
      if (links > MAX_ARRAY_LENGTH - elements.length - extraLinks) {
         throw new RangeError('Invalid array length');
      }

      // Later links of this chain always score at 8x, regardless of other objects.
      const ordered = Math.min(links, INITIAL_MULTIPLIERS.length);
      extraLinks += links - ordered;
      for (let i = 0; i < ordered; i++) {
         const index = tailTime < time ? links - i : i + 1;
         elements.push({
            type: ScoreType.CHAIN_ELEMENT,
            time: index === links ? tailTime : lerp(index / links, time, tailTime),
         });
      }
   }
   elements.sort((a, b) => a.time - b.time);

   let total = extraLinks * ScoreValue[ScoreType.CHAIN_ELEMENT] * MAX_MULTIPLIER;
   for (let i = 0; i < elements.length; i++) {
      total += ScoreValue[elements[i].type] * (INITIAL_MULTIPLIERS[i] ?? MAX_MULTIPLIER);
   }
   return total;
}

function createNoteElements<T extends IScoreBeatmapSubset>(beatmap: T) {
   const mapArcHead = new Map<number, T['difficulty']['arcs']>();
   const mapArcTail = new Map<number, T['difficulty']['arcs']>();
   const mapChainHead = new Map<number, T['difficulty']['chains']>();

   for (let i = 0; i < beatmap.difficulty.arcs.length; i++) {
      const arc = beatmap.difficulty.arcs[i];
      if (!mapArcHead.has(arc.time)) {
         mapArcHead.set(arc.time, []);
      }
      if (!mapArcTail.has(arc.tailTime)) {
         mapArcTail.set(arc.tailTime, []);
      }
      mapArcHead.get(arc.time)!.push(arc);
      mapArcTail.get(arc.tailTime)!.push(arc);
   }

   for (let i = 0; i < beatmap.difficulty.chains.length; i++) {
      const chain = beatmap.difficulty.chains[i];
      if (!mapChainHead.has(chain.time)) {
         mapChainHead.set(chain.time, []);
      }
      mapChainHead.get(chain.time)!.push(chain);
   }

   const elements: { type: Member<typeof ScoreType>; time: number }[] = [];
   const { colorNotes } = beatmap.difficulty;
   for (let i = 0, length = colorNotes.length; i < length; i++) {
      if (!(i in colorNotes)) continue;
      const n = colorNotes[i];
      let type: Member<typeof ScoreType> = ScoreType.NORMAL;
      if (
         mapArcHead.get(n.time)?.some(
            (a) => a.color === n.color && a.posX === n.posX && a.posY === n.posY,
         )
      ) {
         type = ScoreType.ARC_HEAD;
      } else if (
         mapArcTail.get(n.time)?.some(
            (a) => a.color === n.color && a.tailPosX === n.posX && a.tailPosY === n.posY,
         )
      ) {
         type = ScoreType.ARC_TAIL;
      } else if (
         mapChainHead.get(n.time)?.some(
            (c) => c.color === n.color && c.posX === n.posX && c.posY === n.posY,
         )
      ) {
         type = ScoreType.CHAIN_HEAD;
      }
      elements.push({ type, time: n.time });
   }
   return elements;
}
