import { EventLightValue, EventType } from '../../schema/shared/types/constants.ts';

/**
 * Check whether a number is in the ranges `0–19` or `40–43`, or equals `100` or `1000`.
 * The ranges include fractional values.
 *
 * @example
 * ```ts
 * import { isValidEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.RING_LIGHTS });
 * isValidEventType(event.type); // true
 * ```
 */
export function isValidEventType(type: number): boolean {
   // todo: replace with enum once schema changes land
   return (
      (type >= 0 && type <= 19) ||
      (type >= 40 && type <= 43) ||
      type === 100 ||
      type === 1000
   );
}

/**
 * Check if event type is a color boost event.
 *
 * @example
 * ```ts
 * import { isColorBoostEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.COLOR_BOOST });
 * isColorBoostEventType(event.type); // true
 * ```
 */
export function isColorBoostEventType(type: number): boolean {
   return type === EventType.COLOR_BOOST;
}
/**
 * Check if event type is a lane rotation event.
 *
 * @example
 * ```ts
 * import { isLaneRotationEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.EARLY_LANE_ROTATION });
 * isLaneRotationEventType(event.type); // true
 * ```
 */
export function isLaneRotationEventType(type: number): boolean {
   return (
      type === EventType.EARLY_LANE_ROTATION ||
      type === EventType.LATE_LANE_ROTATION
   );
}
/**
 * Check if event type is a special event.
 *
 * @example
 * ```ts
 * import { isSpecialEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.SPECIAL_EVENT_0 });
 * isSpecialEventType(event.type); // true
 * ```
 */
export function isSpecialEventType(type: number): boolean {
   return (
      type === EventType.SPECIAL_EVENT_0 ||
      type === EventType.SPECIAL_EVENT_1 ||
      type === EventType.SPECIAL_EVENT_2 ||
      type === EventType.SPECIAL_EVENT_3
   );
}

/**
 * Check if event type is a BPM change.
 *
 * @example
 * ```ts
 * import { isBpmChangeEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.BPM_CHANGE });
 * isBpmChangeEventType(event.type); // true
 * ```
 */
export function isBpmChangeEventType(type: number): boolean {
   return type === EventType.BPM_CHANGE;
}
/**
 * Check if event type is an NJS change.
 *
 * @example
 * ```ts
 * import { isNjsChangeEventType, EventType, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ type: EventType.NJS_CHANGE });
 * isNjsChangeEventType(event.type); // true
 * ```
 */
export function isNjsChangeEventType(type: number): boolean {
   return type === EventType.NJS_CHANGE;
}
/**
 * Check if light event is an off event.
 *
 * @example
 * ```ts
 * import { isOffEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.OFF });
 * isOffEventValue(event.value); // true
 * ```
 */
export function isOffEventValue(value: number): boolean {
   return value === EventLightValue.OFF;
}
/**
 * Check if light event is an on event.
 *
 * @example
 * ```ts
 * import { isOnEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.BLUE_ON });
 * isOnEventValue(event.value); // true
 * ```
 */
export function isOnEventValue(value: number): boolean {
   return (
      value === EventLightValue.BLUE_ON ||
      value === EventLightValue.RED_ON ||
      value === EventLightValue.WHITE_ON
   );
}
/**
 * Check if light event is a flash event.
 *
 * @example
 * ```ts
 * import { isFlashEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.BLUE_FLASH });
 * isFlashEventValue(event.value); // true
 * ```
 */
export function isFlashEventValue(value: number): boolean {
   return (
      value === EventLightValue.BLUE_FLASH ||
      value === EventLightValue.RED_FLASH ||
      value === EventLightValue.WHITE_FLASH
   );
}
/**
 * Check if light event is a fade event.
 *
 * @example
 * ```ts
 * import { isFadeEventValue, EventLightValue, EventType, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    lightshow: { basicEvents: [
 *       { time: 4, type: EventType.RING_LIGHTS, value: EventLightValue.RED_FADE },
 *       { time: 8, type: EventType.RING_LIGHTS, value: EventLightValue.OFF },
 *    ] },
 * });
 * const fades = beatmap.lightshow.basicEvents.filter((event) => isFadeEventValue(event.value));
 * fades.map((event) => event.time); // [4]
 * ```
 */
export function isFadeEventValue(value: number): boolean {
   return (
      value === EventLightValue.BLUE_FADE ||
      value === EventLightValue.RED_FADE ||
      value === EventLightValue.WHITE_FADE
   );
}
/**
 * Check if light event is a transition event.
 *
 * @example
 * ```ts
 * import { isTransitionEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.WHITE_TRANSITION });
 * isTransitionEventValue(event.value); // true
 * ```
 */
export function isTransitionEventValue(value: number): boolean {
   return (
      value === EventLightValue.BLUE_TRANSITION ||
      value === EventLightValue.RED_TRANSITION ||
      value === EventLightValue.WHITE_TRANSITION
   );
}

/**
 * Check if light event is a blue light.
 *
 * @example
 * ```ts
 * import { isBlueEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.BLUE_ON });
 * isBlueEventValue(event.value); // true
 * ```
 */
export function isBlueEventValue(value: number): boolean {
   return (
      value === EventLightValue.BLUE_ON ||
      value === EventLightValue.BLUE_FLASH ||
      value === EventLightValue.BLUE_FADE ||
      value === EventLightValue.BLUE_TRANSITION
   );
}
/**
 * Check if light event is a red light.
 *
 * @example
 * ```ts
 * import { isRedEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.RED_ON });
 * isRedEventValue(event.value); // true
 * ```
 */
export function isRedEventValue(value: number): boolean {
   return (
      value === EventLightValue.RED_ON ||
      value === EventLightValue.RED_FLASH ||
      value === EventLightValue.RED_FADE ||
      value === EventLightValue.RED_TRANSITION
   );
}
/**
 * Check if light event is a white light.
 *
 * @example
 * ```ts
 * import { isWhiteEventValue, EventLightValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: EventLightValue.WHITE_ON });
 * isWhiteEventValue(event.value); // true
 * ```
 */
export function isWhiteEventValue(value: number): boolean {
   return (
      value === EventLightValue.WHITE_ON ||
      value === EventLightValue.WHITE_FLASH ||
      value === EventLightValue.WHITE_FADE ||
      value === EventLightValue.WHITE_TRANSITION
   );
}

/**
 * Check if event has old Chroma properties.
 *
 * @example
 * ```ts
 * import { isOldChromaEventValue, wrapper } from '@kvl/bsmap';
 *
 * const event = wrapper.createBasicEvent({ value: 2000000000 });
 * isOldChromaEventValue(event.value); // true
 * ```
 */
export function isOldChromaEventValue(value: number): boolean {
   return value >= 2000000000;
}
