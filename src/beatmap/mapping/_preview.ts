import type { IWrapBeatmap } from '../schema/wrapper/types/beatmap.ts';
import type { InferBeatmapVersion } from '../schema/shared/types/infer.ts';
import {
   checkAnimateTrackExpansion,
   checkLegacyTrackTransforms,
} from '../converter/customData/_trackAnimation.ts';
import { convertBeatmap } from './converter.ts';
import { deepCopy } from '../../utils/misc/json.ts';

type Version = InferBeatmapVersion<'difficulty'>;

// Core adapters rebuild their nested classes in clone(). The Beatmap constructor
// only copies file data, so keep wrapper-level metadata separately.
export function copyForConverter(data: IWrapBeatmap): IWrapBeatmap {
   if ('clone' in data && typeof data.clone === 'function') {
      const copy: IWrapBeatmap = data.clone();
      copy.customData = deepCopy(data.customData);
      return copy;
   }
   return deepCopy(data);
}

// A repeat can emit thousands of identical payloads. Check each transform once
// without expanding the track, and leave unrelated lighting data alone.
/**
 * @throws {RangeError} If an AnimateTrack repeat is invalid, the expanded events exceed the
 * array length limit, or the final beat is nonfinite.
 * @throws {Error} If a transform, environment entry or rotation cannot be converted to the target
 * format.
 */
export function previewDifficulty(
   data: IWrapBeatmap,
   target: Version,
   checkME: boolean,
): IWrapBeatmap {
   const { difficulty: d, lightshow: l, version } = data;
   const cd = d.customData;
   if (target === 2 && version >= 3) {
      checkAnimateTrackExpansion(cd, true);
      for (const e of cd.environment ?? []) {
         if (!(e.id && e.lookupMethod) && !e.geometry) {
            throw new Error('Error converting environment v3 to v2');
         }
      }
   } else if (version === 2 && target >= 3) {
      checkLegacyTrackTransforms(cd);
      for (const e of cd._environment ?? []) {
         if (!(e._id && e._lookupMethod) && !e._geometry) {
            throw new Error('Error converting environment v2 to v3');
         }
      }
   }

   // Incompatible object collections survive conversion unchanged. Only the
   // extension checks and lane backports need the derived gameplay objects.
   if (!checkME && version !== 4) return data;
   return convertBeatmap('difficulty', target, {
      ...data,
      difficulty: {
         ...d,
         colorNotes: d.colorNotes.map((note) => ({ ...note })),
         bombNotes: d.bombNotes.map((note) => ({ ...note })),
         obstacles: d.obstacles.map((wall) => ({ ...wall })),
         arcs: d.arcs.map((arc) => ({ ...arc, customData: { ...arc.customData } })),
         chains: d.chains.map((chain) => ({ ...chain })),
         customData: {
            fakeColorNotes: cd.fakeColorNotes,
            fakeBombNotes: cd.fakeBombNotes,
            fakeObstacles: cd.fakeObstacles,
         },
      },
      lightshow: {
         ...l,
         basicEvents: [],
         waypoints: l.waypoints.map((w) => ({ ...w, customData: { ...w.customData } })),
      },
   }, version as Version);
}
