import type { StandardSchemaV1 } from '@standard-schema/spec';
import { DifficultySchema as V1DifficultySchema } from '../schema/v1/declaration/_difficulty.ts';
import { InfoSchema as V1InfoSchema } from '../schema/v1/declaration/_info.ts';
import { BPMInfoSchema as V2AudioSchema } from '../schema/v2/declaration/_audioData.ts';
import { InfoSchema as V2InfoSchema } from '../schema/v2/declaration/_info.ts';
import { AudioDataSchema as V4AudioSchema } from '../schema/v4/declaration/_audioData.ts';
import { DifficultySchema as V2DifficultySchema } from '../schema/v2/declaration/_difficulty.ts';
import { InfoSchema as V4InfoSchema } from '../schema/v4/declaration/_info.ts';
import { DifficultySchema as V3DifficultySchema } from '../schema/v3/declaration/_difficulty.ts';
import { DifficultySchema as V4DifficultySchema } from '../schema/v4/declaration/_difficulty.ts';
import { LightshowSchema as V4LightshowSchema } from '../schema/v4/declaration/_lightshow.ts';
import type { ISchemaCheckOptions } from './types/schema.ts';
import type { BeatmapFileType } from '../schema/shared/types/schema.ts';
import type { InferBeatmapSerial, InferBeatmapVersion } from '../schema/shared/types/infer.ts';
import { getLogger } from '../../logger.ts';
import { schemaCheck } from '../validator/schema.ts';

function tag(...rest: string[]): string[] {
   return ['process', ...rest];
}

type CheckMap<T extends BeatmapFileType> = {
   [TVersion in InferBeatmapVersion<T>]: () => StandardSchemaV1<InferBeatmapSerial<T, TVersion>>;
};

/** Data check version map for schema beatmap info. */
export const infoCheckMap: CheckMap<'info'> = {
   1: V1InfoSchema,
   2: V2InfoSchema,
   4: V4InfoSchema,
} as const satisfies CheckMap<'info'>;

/** Data check version map for schema beatmap audio data. */
export const audioDataCheckMap: CheckMap<'audioData'> = {
   2: V2AudioSchema,
   4: V4AudioSchema,
} as const satisfies CheckMap<'audioData'>;

/** Data check version map for schema beatmap difficulty. */
export const difficultyCheckMap: CheckMap<'difficulty'> = {
   1: V1DifficultySchema,
   2: V2DifficultySchema,
   3: V3DifficultySchema,
   4: V4DifficultySchema,
} as const satisfies CheckMap<'difficulty'>;

/** Data check version map for schema beatmap lightshow. */
export const lightshowCheckMap: CheckMap<'lightshow'> = {
   4: V4LightshowSchema,
} as const satisfies CheckMap<'lightshow'>;

const defaultOptions: ISchemaCheckOptions = {
   enabled: true,
   throwOn: {
      unused: false,
      missing: true,
      ignoreOptional: false,
      nullish: true,
      wrongType: true,
      notInt: false,
      notUnsigned: false,
   },
};

/** @throws {Error} If no schema is registered for the file type and version. */
function getSchema(
   type: BeatmapFileType,
   version: number,
   create: (() => StandardSchemaV1) | undefined,
): StandardSchemaV1 {
   if (!create) {
      throw new Error(
         `No schema check found for ${type} beatmap version ${version}.`,
      );
   }
   return create();
}

/**
 * Ensures the serial contents of the beatmap file conforms to its schema.
 * @param type The beatmap file type.
 * @param data The serial contents of the beatmap file.
 * @param version The implied map format of the beatmap file.
 * @param options The options supplied to the validator.
 * @throws {Error} If validation is enabled and the schema is missing or an issue triggers
 * `throwOn`.
 * @throws {TypeError} If the schema returns a promise or an issue path starts with a symbol.
 */
export function validateJSON<
   TFileType extends BeatmapFileType,
   TVersion extends InferBeatmapVersion<TFileType>,
   TSerial extends InferBeatmapSerial<TFileType, TVersion>,
>(
   type: BeatmapFileType,
   data: TSerial,
   version: TVersion,
   options?: Partial<ISchemaCheckOptions>,
): StandardSchemaV1.Issue[] {
   const logger = getLogger();

   const opt: Required<ISchemaCheckOptions> = {
      enabled: options?.enabled ?? defaultOptions.enabled,
      throwOn: {
         ...defaultOptions.throwOn,
         ...options?.throwOn,
      },
   };

   if (!opt.enabled) return [];

   logger?.tInfo(
      tag('validateJSON'),
      `Validating serial contents for ${type} with version ${version}`,
   );

   switch (type) {
      case 'info': {
         const schema = getSchema(
            type,
            version as number,
            infoCheckMap[version as InferBeatmapVersion<'info'>],
         );
         return schemaCheck(data, schema, type, undefined, opt.throwOn);
      }
      case 'audioData': {
         const schema = getSchema(
            type,
            version as number,
            audioDataCheckMap[version as InferBeatmapVersion<'audioData'>],
         );
         return schemaCheck(data, schema, type, undefined, opt.throwOn);
      }
      case 'difficulty': {
         const schema = getSchema(
            type,
            version as number,
            difficultyCheckMap[version as InferBeatmapVersion<'difficulty'>],
         );
         return schemaCheck(data, schema, type, undefined, opt.throwOn);
      }
      case 'lightshow': {
         const schema = getSchema(
            type,
            version as number,
            lightshowCheckMap[version as InferBeatmapVersion<'lightshow'>],
         );
         return schemaCheck(data, schema, type, undefined, opt.throwOn);
      }
      default: {
         logger?.tWarn(tag(), `No check map found. Skipping validation step.`);
         return [];
      }
   }
}
