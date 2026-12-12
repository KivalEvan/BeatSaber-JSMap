import type { IArc } from './arc.ts';
import type { IBombNote } from './bombNote.ts';
import type { IChain } from './chain.ts';
import type { IColorNote } from './colorNote.ts';
import type { IItem } from './item.ts';
import type { INJSEvent } from './njsEvent.ts';
import type { IObject, IObjectArc, IObjectChain, IObjectLane } from './object.ts';
import type { IObstacle } from './obstacle.ts';
import type { ISpawnRotation } from './spawnRotation.ts';

/**
 * A v4 beatmap file with gameplay objects and their indexed data tables.
 *
 * Object indices refer to data rows of the matching type. Arcs reference
 * `colorNotesData` for both endpoints. Chains reference it for the head.
 * JSMap uses row 0 for an omitted index. If both the index and table are
 * omitted, JSMap uses the object defaults.
 *
 * @example A red note on beat 4 using the first color note data row.
 * ```ts
 * const difficulty: IDifficulty = {
 *    version: '4.1.0',
 *    colorNotes: [{ b: 4, i: 0 }],
 *    colorNotesData: [{ x: 1, y: 0, c: 0, d: 1 }],
 * };
 * ```
 */
export interface IDifficulty extends IItem {
   version: '4.0.0' | '4.1.0';
   colorNotes?: IObjectLane[];
   colorNotesData?: IColorNote[];
   bombNotes?: IObjectLane[];
   bombNotesData?: IBombNote[];
   obstacles?: IObjectLane[];
   obstaclesData?: IObstacle[];
   chains?: IObjectChain[];
   chainsData?: IChain[];
   arcs?: IObjectArc[];
   arcsData?: IArc[];
   /** @deprecated Unsupported in v4. Kept only for optional cleanup of legacy data. */
   spawnRotations?: IObject[];
   /** @deprecated Unsupported in v4. Kept only for optional cleanup of legacy data. */
   spawnRotationsData?: ISpawnRotation[];
   /** Note jump speed events are available from version 4.1.0. */
   njsEvents?: IObject[];
   /** Data rows referenced by `njsEvents`. */
   njsEventData?: INJSEvent[];
}
