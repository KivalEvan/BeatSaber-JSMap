import * as bookmark from './_bookmark.ts';

/** Schema for v3 custom `Bookmark`. */
export const CustomBookmarkSchema: ReturnType<typeof bookmark.CustomBookmarkSchema> =
   /* @__PURE__ */ bookmark.CustomBookmarkSchema();

import * as bpmChange from './_bpmChange.ts';

/** Schema for v3 custom `BPM Change`. */
export const CustomBPMChangeSchema: ReturnType<typeof bpmChange.CustomBPMChangeSchema> =
   /* @__PURE__ */ bpmChange.CustomBPMChangeSchema();

import * as difficulty from './_difficulty.ts';

/** Schema for v3 `Difficulty` custom data. */
export const CustomDataDifficultySchema: ReturnType<typeof difficulty.CustomDataDifficultySchema> =
   /* @__PURE__ */ difficulty.CustomDataDifficultySchema();
