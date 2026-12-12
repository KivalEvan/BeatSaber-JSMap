import type { ICustomDataBase } from '../../schema/shared/types/custom/customData.ts';
import type { ICustomDataNote } from '../../schema/v2/types/custom/note.ts';
import type { ICustomDataObstacle } from '../../schema/v2/types/custom/obstacle.ts';
import { isEmpty } from '../../../utils/misc/json.ts';
import { animationV3Names, copyRenamedKeys, objectKeys, renameKeys } from './_helpers.ts';

const names = {
   .../* @__PURE__ */ Object.fromEntries(objectKeys),
   _disableSpawnEffect: null,
   _interactable: null,
   _animation: null,
};

export default function <T extends ICustomDataBase>(
   customData?: ICustomDataNote & ICustomDataObstacle,
): T {
   if (!customData || isEmpty(customData)) return {} as T;
   const cd = copyRenamedKeys(customData, names);

   // Invert the flags only when the target spelling is absent.
   cd.spawnEffect ??= typeof customData._disableSpawnEffect === 'boolean'
      ? !customData._disableSpawnEffect
      : undefined;

   cd.uninteractable ??= typeof customData._interactable === 'boolean'
      ? !customData._interactable
      : undefined;

   if (customData._animation) {
      cd.animation ??= renameKeys(customData._animation, animationV3Names);
   }

   return cd as T;
}
