import type { IArc } from './arc.ts';
import type { ICustomDataDifficulty } from './custom/difficulty.ts';
import type { IEvent } from './event.ts';
import type { INote } from './note.ts';
import type { IObstacle } from './obstacle.ts';
import type { ISpecialEventsKeywordFilters } from './specialEventsKeywordFilters.ts';
import type { IWaypoint } from './waypoint.ts';

/**
 * Schema for a v2 difficulty file. `_notes` contains color notes and bombs.
 * `_events` contains lighting, rotation, color boost, and BPM changes.
 *
 * @example
 * ```ts
 * const difficulty: IDifficulty = {
 *    _version: '2.5.0',
 *    _notes: [{ _time: 4, _lineIndex: 1, _lineLayer: 0, _type: 0, _cutDirection: 1 }],
 *    _events: [{ _time: 8, _type: 100, _floatValue: 150 }],
 * };
 * ```
 */
export interface IDifficulty {
   _version?: `2.${0 | 2 | 4 | 5 | 6}.0`;
   _notes?: INote[];
   _sliders?: IArc[];
   _obstacles?: IObstacle[];
   _events?: IEvent[];
   _waypoints?: IWaypoint[];
   _specialEventsKeywordFilters?: ISpecialEventsKeywordFilters;
   _customData?: ICustomDataDifficulty;
}
