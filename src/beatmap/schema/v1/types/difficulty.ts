import type { INote } from './note.ts';
import type { IObstacle } from './obstacle.ts';
import type { IEvent } from './event.ts';
import type { ICustomDifficulty } from './custom/difficulty.ts';

/**
 * Schema for a v1 difficulty file. Tempo and jump settings are stored in this file.
 * The `_notes` array contains both color notes and bombs.
 */
export interface IDifficulty extends ICustomDifficulty {
   _version: '1.5.0';
   /**
    * Song tempo in beats per minute.
    *
    * **Type:** `f32`
    */
   _beatsPerMinute: number;
   /**
    * **Type:** `i32`
    */
   _beatsPerBar: number;
   /**
    * **Type:** `f32`
    */
   _shuffle: number;
   /**
    * **Type:** `f32`
    */
   _shufflePeriod: number;
   /**
    * **Type:** `f32`
    */
   _noteJumpSpeed: number;
   /**
    * Note jump start offset in beats.
    *
    * **Type:** `f32`
    */
   _noteJumpStartBeatOffset: number;
   /**
    * JSMap reads lighting, rotation, color boost, and BPM changes from this array.
    */
   _events: IEvent[];
   _notes: INote[];
   _obstacles: IObstacle[];
}
