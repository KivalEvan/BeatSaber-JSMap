// deno-lint-ignore-file no-explicit-any no-explicit-any
import type { MirrorFn } from '../schema/shared/types/functions.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import type { BeatmapFileType, CustomDataOwnership } from '../schema/shared/types/schema.ts';
import type { ISchemaCheckOptions } from '../mapping/types/schema.ts';

/** Options for loading versioned JSON into a normalized wrapper. */
export interface ILoadOptions<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper = Record<string, any>,
   TSerial = Record<string, any>,
> {
   /**
    * Convert when the source and requested target versions differ.
    * If false, a mismatch throws.
    *
    * @default true
    */
   forceConvert?: boolean;
   /**
    * Defines how deserialized custom data is owned.
    *
    * `copy` keeps caller-owned JSON independent. `transfer` gives the final preprocessor output
    * to the loader and preserves its references. Repeated indexed records can then share mutable
    * custom data. Direct loads default to `copy`. File reads default to `transfer`.
    *
    * @default 'copy' for direct load operations.
    */
   customDataOwnership?: CustomDataOwnership;
   /** Schema checks before deserialization. Disabled unless `enabled` is true. */
   schemaCheck?: Partial<ISchemaCheckOptions>;
   /**
    * Call the wrapper’s `sort` method if it has one.
    *
    * @default true
    */
   sort?: boolean;
   /**
    * Run on JSON before version detection and schema validation. The first
    * function converts the input shape. Later functions run in array order.
    * These functions can mutate the caller’s JSON.
    *
    * @default []
    */
   preprocess?: [
      ((data: TSerial, version?: TVersion | null) => InferBeatmapSerial<TFileType, TVersion>),
      ...MirrorFn<InferBeatmapSerial<TFileType, TVersion>>[],
   ];
   /**
    * Run after deserialization, conversion, and sorting. Functions before
    * the last run in reverse array order. The last function converts the
    * wrapper to the returned shape.
    *
    * @default []
    */
   postprocess?: [
      ...MirrorFn<InferBeatmapWrapper<TFileType>>[],
      ((data: InferBeatmapWrapper<TFileType>, version?: TVersion | null) => TWrapper),
   ];
}
