// deno-lint-ignore-file no-explicit-any
import type { MirrorFn } from '../schema/shared/types/functions.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../schema/shared/types/infer.ts';
import type { BeatmapFileType } from '../schema/shared/types/schema.ts';
import type { ICompatibilityOptions } from '../mapping/types/compatibility.ts';
import type { IOptimizeOptions } from '../mapping/types/optimize.ts';
import type { ISchemaCheckOptions } from '../mapping/types/schema.ts';

/** Options for serializing a normalized wrapper to a JSON object. */
export interface ISaveOptions<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TWrapper = Record<string, any>,
   TSerial = Record<string, any>,
> {
   /**
    * Has no effect on save functions. File writers use their own `format` option.
    *
    * @default 0
    */
   format?: number;
   /**
    * Convert when the source and requested target versions differ.
    * If false, a mismatch throws.
    *
    * @default true
    */
   forceConvert?: boolean;
   /** Compatibility and output schema checks. Enabled by default. */
   validate?: Partial<ISaveValidate>;
   /** JSON optimization options. Optimization is enabled by default. */
   optimize?: Partial<IOptimizeOptions>;
   /**
    * Call the wrapper’s `sort` method if it has one.
    *
    * @default true
    */
   sort?: boolean;
   /**
    * Run on the wrapper before conversion and validation. The first function
    * converts the input shape. Later functions run in array order. These
    * functions can mutate the caller’s wrapper.
    *
    * @default []
    */
   preprocess?: [
      ((data: TWrapper, version?: TVersion | null) => InferBeatmapWrapper<TFileType>),
      ...MirrorFn<InferBeatmapWrapper<TFileType>>[],
   ];
   /**
    * Run after serialization, optimization, and schema validation. Functions
    * before the last run in reverse array order. The last function converts
    * the JSON to the returned shape.
    *
    * @default []
    */
   postprocess?: [
      ...MirrorFn<InferBeatmapSerial<TFileType, TVersion>>[],
      ((data: InferBeatmapSerial<TFileType, TVersion>, version?: TVersion | null) => TSerial),
   ];
}

/** Validation settings for save operations. */
export interface ISaveValidate {
   /**
    * Enable compatibility and output schema checks.
    *
    * @default true
    */
   enabled?: boolean;
   /**
    * Has no effect on save functions.
    *
    * @default false
    */
   vanilla?: boolean;
   /** Check wrapper compatibility before serialization. */
   compatibility?: ICompatibilityOptions;
   /** Check the serialized JSON after optimization. */
   schemaCheck?: ISchemaCheckOptions;
}
