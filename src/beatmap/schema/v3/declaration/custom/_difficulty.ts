import * as v from 'valibot';
import type { ICustomDataDifficulty } from '../../types/custom/difficulty.ts';
import type { InferObjectEntries } from '../../../_helpers.ts';
import { CustomBookmarkSchema } from './_bookmark.ts';
import { CustomBPMChangeSchema } from './_bpmChange.ts';

/** Schema declaration for v3 `Difficulty` custom data. */
export function CustomDataDifficultySchema(): v.LooseObjectSchema<
   InferObjectEntries<ICustomDataDifficulty>,
   undefined
> {
   return v.looseObject<InferObjectEntries<ICustomDataDifficulty>>({
      time: v.optional(v.number()),
      bookmarks: v.optional(v.array(CustomBookmarkSchema())),
      BPMChanges: v.optional(v.array(CustomBPMChangeSchema())),
   });
}
