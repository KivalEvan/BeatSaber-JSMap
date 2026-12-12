import type { IWrapLightTranslationEventBoxGroup } from '../../beatmap/schema/wrapper/types/lightTranslationEventBoxGroup.ts';
import type { DeepPartial } from '../../types/utils.ts';
import { deepCopy } from '../../utils/misc/json.ts';
import { reconcileClassObject } from './helpers/_misc.ts';
import { EventBoxGroup } from './abstract/eventBoxGroup.ts';
import { LightTranslationEventBox } from './lightTranslationEventBox.ts';
import { createLightTranslationEventBoxGroup } from '../../beatmap/schema/wrapper/lightTranslationEventBoxGroup.ts';

/**
 * Core beatmap light translation event box group.
 */
export class LightTranslationEventBoxGroup extends EventBoxGroup
   implements IWrapLightTranslationEventBoxGroup {
   static defaultValue: IWrapLightTranslationEventBoxGroup =
      /* @__PURE__ */ createLightTranslationEventBoxGroup();

   static createOne(
      data: DeepPartial<IWrapLightTranslationEventBoxGroup> = {},
   ): LightTranslationEventBoxGroup {
      return new this(data);
   }
   static create(
      ...data: DeepPartial<IWrapLightTranslationEventBoxGroup>[]
   ): LightTranslationEventBoxGroup[] {
      return data.length ? data.map((obj) => new this(obj)) : [new this()];
   }
   constructor(data: DeepPartial<IWrapLightTranslationEventBoxGroup> = {}) {
      super();
      this.time = data.time ?? LightTranslationEventBoxGroup.defaultValue.time;
      this.id = data.id ?? LightTranslationEventBoxGroup.defaultValue.id;
      this.boxes = (
         data.boxes ?? LightTranslationEventBoxGroup.defaultValue.boxes
      ).map((e) => new LightTranslationEventBox(e));
      this.customData = deepCopy(
         data.customData ??
            LightTranslationEventBoxGroup.defaultValue.customData,
      );
   }

   override reconcile(): this {
      this.boxes = reconcileClassObject(this.boxes, LightTranslationEventBox);
      for (let j = 0; j < this.boxes.length; j++) {
         this.boxes[j].reconcile();
      }
      return this;
   }

   boxes: LightTranslationEventBox[];
}
