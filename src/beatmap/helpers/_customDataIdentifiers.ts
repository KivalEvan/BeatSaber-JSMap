import { hasOwn } from '../../utils/misc/_hasOwn.ts';

const entries = Symbol();
const exactString = Symbol();

type IdentifierField = true | IdentifierFields;

export interface IdentifierFields {
   readonly [key: string]: IdentifierField | undefined;
   readonly [entries]?: IdentifierField;
   readonly [exactString]?: true;
}

const trackName: IdentifierFields = { [exactString]: true, [entries]: true };
const tracks = { track: trackName, _track: trackName };
export const nullableCoordinates: IdentifierFields = {};

const animationFields: IdentifierFields = {
   position: true,
   offsetPosition: true,
   rotation: true,
   offsetWorldRotation: true,
   localRotation: true,
   scale: true,
   dissolve: true,
   dissolveArrow: true,
   interactable: true,
   definitePosition: true,
   time: true,
   color: true,
   _position: true,
   _rotation: true,
   _localRotation: true,
   _scale: true,
   _dissolve: true,
   _dissolveArrow: true,
   _interactable: true,
   _definitePosition: true,
   _time: true,
   _color: true,
};

const trackAnimation = { ...tracks, ...animationFields };
const cameraProperties: IdentifierFields = { culling: tracks };
const camera = { properties: cameraProperties };
const cameraResets = [
   'depthTextureMode',
   'clearFlags',
   'backgroundColor',
   'culling',
   'bloomPrePass',
   'mainEffect',
];
const eventDataFields: IdentifierFields = {
   AnimateTrack: {
      ...trackAnimation,
      _attenuation: true,
      _offset: true,
      _startY: true,
      _height: true,
   },
   AssignPathAnimation: trackAnimation,
   AssignTrackParent: {
      parentTrack: true,
      _parentTrack: true,
      childrenTracks: trackName,
      _childrenTracks: trackName,
   },
   AssignFogTrack: tracks,
   AssignPlayerToTrack: tracks,
   AnimateComponent: {
      ...tracks,
      BloomFogEnvironment: { attenuation: true, offset: true, startY: true, height: true },
      TubeBloomPrePassLight: { colorAlphaMultiplier: true, bloomFogIntensityMultiplier: true },
   },
   InstantiatePrefab: tracks,
   CreateCamera: camera,
   SetCameraProperty: camera,
   AssignObjectPrefab: {
      colorNotes: tracks,
      burstSliders: tracks,
      burstSliderElements: tracks,
      // Preserve track names in maps authored with the previous JSMap spelling.
      burstSlidersElement: tracks,
      bombNotes: tracks,
   },
};

const customEvent: IdentifierFields = {};
const customEvents: IdentifierFields = { [entries]: customEvent };
const objectFields: IdentifierFields = {
   ...tracks,
   _position: nullableCoordinates,
   coordinates: nullableCoordinates,
   tailCoordinates: nullableCoordinates,
   animation: animationFields,
   _animation: animationFields,
   link: true,
   nameFilter: true,
   _nameFilter: true,
};
const fakeObjects: IdentifierFields = { [entries]: { customData: objectFields } };
const material: IdentifierFields = { [exactString]: true, ...tracks };
const materials: IdentifierFields = { [entries]: material };
const bpmChange: IdentifierFields = {};
const lightWithId: IdentifierFields = {};
const environment: IdentifierFields = {
   [entries]: {
      ...tracks,
      id: true,
      _id: true,
      geometry: { material },
      _geometry: { _material: material },
      components: { ILightWithId: lightWithId },
   },
};

export const customDataIdentifiers: IdentifierFields = {
   ...objectFields,
   customEvents,
   _customEvents: customEvents,
   _BPMChanges: { [entries]: bpmChange },
   _pointDefinitions: { [entries]: { _name: true } },
   environment,
   _environment: environment,
   materials,
   _materials: materials,
   fakeColorNotes: fakeObjects,
   fakeBombNotes: fakeObjects,
   fakeObstacles: fakeObjects,
   fakeBurstSliders: fakeObjects,
};

/** Vivify resets require a present key. Old ChroMapper exports also contain unused nulls. */
export function customDataNull(
   fields: IdentifierFields | undefined,
   key: string,
   difficultyVersion: 2 | 3 | undefined,
) {
   if (fields === nullableCoordinates) return 'preserve';
   if (difficultyVersion === 2 && fields === bpmChange && key === '_customData') return 'omit';
   if (difficultyVersion === 3) {
      if (fields === lightWithId && key === 'lightID') return 'omit';
      if (fields === cameraProperties && cameraResets.includes(key)) return 'preserve';
   }
}

export function identifierField(
   fields: IdentifierFields | undefined,
   object: Record<string, unknown> | unknown[],
   key: string,
): IdentifierField | undefined {
   if (!fields) return;
   if (fields === customEvent) {
      const event = object as Record<string, unknown>;
      const type = key === 'd' ? event.t : key === '_data' ? event._type : undefined;
      if (typeof type !== 'string') return;
      const eventType = type.trim();
      return hasOwn(eventDataFields, eventType) ? eventDataFields[eventType] : undefined;
   }
   return fields[entries] ?? (hasOwn(fields, key) ? fields[key] : undefined);
}

export function preservesString(field: IdentifierField | undefined): boolean {
   return field === true || field?.[exactString] === true;
}
