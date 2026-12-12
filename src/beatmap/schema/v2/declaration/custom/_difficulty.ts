import * as v from 'valibot';
import type { ICustomDataDifficulty } from '../../types/custom/difficulty.ts';
import type { InferObjectEntries } from '../../../_helpers.ts';
import { CustomBookmarkSchema } from './_bookmark.ts';
import { CustomBPMChangeOldSchema, CustomBPMChangeSchema } from './_bpmChange.ts';

/** Schema declaration for v2 `Difficulty` custom data. */
export function CustomDataDifficultySchema(): v.LooseObjectSchema<
   InferObjectEntries<ICustomDataDifficulty>,
   undefined
> {
   return v.looseObject<InferObjectEntries<ICustomDataDifficulty>>({
      _time: v.optional(v.number()),
      _bookmarks: v.optional(v.array(CustomBookmarkSchema())),
      _bpmChanges: v.optional(v.array(CustomBPMChangeOldSchema())),
      _BPMChanges: v.optional(v.array(CustomBPMChangeSchema())),
   });
}
