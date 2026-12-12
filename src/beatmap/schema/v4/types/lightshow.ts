import type { IBasicEventTypesWithKeywords } from '../../v3/types/basicEventTypesWithKeywords.ts';
import type { IBasicEvent } from './basicEvent.ts';
import type { IColorBoostEvent } from './colorBoostEvent.ts';
import type { IEventBoxGroup } from './eventBoxGroup.ts';
import type { IFxEventBox } from './fxEventBox.ts';
import type { IFxEventFloat } from './fxEventFloat.ts';
import type { IIndexFilter } from './indexFilter.ts';
import type { IItem } from './item.ts';
import type { ILightColorEvent } from './lightColorEvent.ts';
import type { ILightColorEventBox } from './lightColorEventBox.ts';
import type { ILightRotationEvent } from './lightRotationEvent.ts';
import type { ILightRotationEventBox } from './lightRotationEventBox.ts';
import type { ILightTranslationEvent } from './lightTranslationEvent.ts';
import type { ILightTranslationEventBox } from './lightTranslationEventBox.ts';
import type { IObject, IObjectLane } from './object.ts';
import type { IWaypoint } from './waypoint.ts';

/**
 * A v4 lightshow file with basic events and indexed event box groups.
 *
 * Each group selects the event box and event data tables through its type.
 * Event box filters use `indexFilters`.
 *
 * @example A color event at the start of a group on beat 4.
 * ```ts
 * const lightshow: ILightshow = {
 *    version: '4.0.0',
 *    eventBoxGroups: [{ b: 4, g: 0, t: 1, e: [{ f: 0, e: 0, l: [{ b: 0, i: 0 }] }] }],
 *    indexFilters: [{}],
 *    lightColorEventBoxes: [{}],
 *    lightColorEvents: [{ c: 0, b: 1 }],
 * };
 * ```
 */
export interface ILightshow extends IItem {
   version: '4.0.0';
   waypoints?: IObjectLane[];
   waypointsData?: IWaypoint[];
   basicEvents?: IObject[];
   basicEventsData?: IBasicEvent[];
   colorBoostEvents?: IObject[];
   colorBoostEventsData?: IColorBoostEvent[];
   eventBoxGroups?: IEventBoxGroup[];
   indexFilters?: IIndexFilter[];
   lightColorEventBoxes?: ILightColorEventBox[];
   lightColorEvents?: ILightColorEvent[];
   lightRotationEventBoxes?: ILightRotationEventBox[];
   lightRotationEvents?: ILightRotationEvent[];
   lightTranslationEventBoxes?: ILightTranslationEventBox[];
   lightTranslationEvents?: ILightTranslationEvent[];
   fxEventBoxes?: IFxEventBox[];
   floatFxEvents?: IFxEventFloat[];
   basicEventTypesWithKeywords?: IBasicEventTypesWithKeywords;
   useNormalEventsAsCompatibleEvents?: boolean;
}
