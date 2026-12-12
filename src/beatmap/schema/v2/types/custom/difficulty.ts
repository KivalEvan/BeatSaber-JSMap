import type { IBookmark } from './bookmark.ts';
import type { IBPMChange, IBPMChangeOld } from './bpmChange.ts';
import type { IChromaCustomData } from './chroma.ts';
import type { ICustomDataBase } from '../../../shared/types/custom/customData.ts';
import type { IPointDefinition } from './pointDefinition.ts';
import type { ICustomEvent } from './customEvent.ts';

/**
 * Custom data interface for difficulty file.
 */
export interface ICustomDataDifficulty extends ICustomDataBase, IChromaCustomData {
   /**
    * Time spent in editor.
    *
    * **Type:** `f32`
    */
   _time?: number;
   /** Events that target tracks or mod features. Their times use beats. */
   _customEvents?: ICustomEvent[];
   /** Named animations that events can reference by `_name`. */
   _pointDefinitions?: IPointDefinition[];
   _bpmChanges?: IBPMChangeOld[];
   _BPMChanges?: IBPMChange[];
   _bookmarks?: IBookmark[];
}
