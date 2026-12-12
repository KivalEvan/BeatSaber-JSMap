import type { ICustomDataBase } from '../../schema/shared/types/custom/customData.ts';
import type { ICustomDataNote } from '../../schema/v3/types/custom/note.ts';
import type { ICustomDataObstacle } from '../../schema/v3/types/custom/obstacle.ts';
import { isEmpty } from '../../../utils/misc/json.ts';
import { animationV2Names, copyRenamedKeys, objectKeys, renameKeys } from './_helpers.ts';

const names = {
   .../* @__PURE__ */ Object.fromEntries(/* @__PURE__ */ objectKeys.map(([v2, v3]) => [v3, v2])),
   spawnEffect: null,
   uninteractable: null,
   animation: null,
};

export default function <T extends ICustomDataBase>(
   customData?: ICustomDataNote & ICustomDataObstacle,
): T {
   if (!customData || isEmpty(customData)) return {} as T;
   const cd = copyRenamedKeys(customData, names);

   // Invert the flags only when the target spelling is absent.
   cd._disableSpawnEffect ??= typeof customData.spawnEffect === 'boolean'
      ? !customData.spawnEffect
      : undefined;

   cd._interactable ??= typeof customData.uninteractable === 'boolean'
      ? !customData.uninteractable
      : undefined;

   if (customData.animation) {
      cd._animation ??= renameKeys(customData.animation, animationV2Names);
   }

   return cd as T;
}
