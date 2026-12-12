import * as v from 'valibot';
import type { IObject, IObjectArc, IObjectChain, IObjectLane } from '../types/object.ts';
import { field, type InferObjectEntries } from '../../_helpers.ts';
import { CustomDataSchema } from '../../shared/declaration/_common.ts';

/** Schema declaration for v4 `Object`. */
export function ObjectSchema(): v.ObjectSchema<
   InferObjectEntries<IObject>,
   undefined
> {
   return v.object<InferObjectEntries<IObject>>({
      b: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      i: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}

/** Schema declaration for v4 `Object Lane`. */
export function ObjectLaneSchema(): v.ObjectSchema<
   InferObjectEntries<IObjectLane>,
   undefined
> {
   return v.object<InferObjectEntries<IObjectLane>>({
      b: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      i: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      r: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}

/** Schema declaration for v4 `Object Chain`. */
export function ObjectChainSchema(): v.ObjectSchema<
   InferObjectEntries<IObjectChain>,
   undefined
> {
   return v.object<InferObjectEntries<IObjectChain>>({
      hb: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      hr: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      tb: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      tr: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      i: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      ci: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}

/** Schema declaration for v4 `Object Arc`. */
export function ObjectArcSchema(): v.ObjectSchema<
   InferObjectEntries<IObjectArc>,
   undefined
> {
   return v.object<InferObjectEntries<IObjectArc>>({
      hb: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      hi: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      hr: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      tb: field(v.optional(v.number()), {
         version: '4.0.0',
      }),
      ti: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      tr: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      ai: field(v.optional(v.pipe(v.number(), v.integer())), {
         version: '4.0.0',
      }),
      customData: field(v.optional(CustomDataSchema())),
   });
}
