import type { Easings } from '../../../../../types/easings.ts';
import type { Vector3PointDefinition } from '../../../shared/types/custom/heck.ts';

/** Heck track names targeted by a v2 custom event. */
export interface IHeckBase {
   _track?: string | string[];
}

/** Heck properties for the v2 `AnimateTrack` event. */
export interface IHeckCustomEventDataAnimateTrack extends Required<IHeckBase> {
   /**
    * Animation duration in beats.
    *
    * **Type:** `f32`
    */
   _duration?: number;
   _easing?: Easings;
   _position?: string | Vector3PointDefinition;
   _rotation?: string | Vector3PointDefinition;
   _localRotation?: string | Vector3PointDefinition;
   _scale?: string | Vector3PointDefinition;
}

/** Heck properties for the v2 `AssignPathAnimation` event. */
export interface IHeckCustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   /**
    * Transition duration in beats.
    *
    * **Type:** `f32`
    */
   _duration?: number;
   _easing?: Easings;
   _position?: string | Vector3PointDefinition;
   _rotation?: string | Vector3PointDefinition;
   _localRotation?: string | Vector3PointDefinition;
   _scale?: string | Vector3PointDefinition;
}

export interface IInfoSettingsCustomData {
   _settings?: {
      [key: string]: { [key: string]: boolean | string | number | undefined } | undefined;
   };
}
/** Heck player, modifier, environment, color, and graphics settings for v2 Info. */
export interface IHeckInfoCustomData extends IInfoSettingsCustomData {
   _settings?: {
      _playerOptions?: {
         _leftHanded?: boolean;
         _playerHeight?: number;
         _automaticPlayerHeight?: boolean;
         _sfxVolume?: number;
         _reduceDebris?: boolean;
         _noTextsAndHuds?: boolean;
         _noFailEffects?: boolean;
         _advancedHud?: boolean;
         _autoRestart?: boolean;
         _saberTrailIntensity?: number;
         _noteJumpDurationTypeSettings?: 'Dynamic' | 'Static';
         _noteJumpFixedDuration?: number;
         _noteJumpStartBeatOffset?: number;
         _hideNoteSpawnEffect?: boolean;
         _adaptiveSfx?: boolean;
         _environmentEffectsFilterDefaultPreset?: 'AllEffects' | 'StrobeFilter' | 'NoEffects';
         _environmentEffectsFilterExpertPlusPreset?: 'AllEffects' | 'StrobeFilter' | 'NoEffects';
      };
      _modifiers?: {
         _energyType?: 'Bar' | 'Battery';
         _noFailOn0Energy?: boolean;
         _instaFail?: boolean;
         _failOnSaberClash?: boolean;
         _enabledObstacleType?: 'All' | 'FullHeightOnly' | 'NoObstacles';
         _fastNotes?: boolean;
         _strictAngles?: boolean;
         _disappearingArrows?: boolean;
         _ghostNotes?: boolean;
         _noBombs?: boolean;
         _songSpeed?: 'Normal' | 'Faster' | 'Slower' | 'SuperFast';
         _noArrows?: boolean;
         _proMode?: boolean;
         _zenMode?: boolean;
         _smallCubes?: boolean;
      };

      _environments?: {
         _overrideEnvironments?: boolean;
      };
      _colors?: {
         _overrideDefaultColors?: boolean;
      };
      _graphics?: {
         _mirrorGraphicsSettings?: 0 | 1 | 2 | 3;
         _mainEffectGraphicsSettings?: 0 | 1;
         _smokeGraphicsSettings?: 0 | 1;
         _burnMarkTrailsEnabled?: boolean;
         _screenDisplacementEffectsEnabled?: boolean;
         _maxShockwaveParticles?: 0 | 1 | 2;
      };
   };
}
