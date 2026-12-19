// deno-lint-ignore-file no-explicit-any
import type { MirrorFn } from '../beatmap/schema/shared/types/functions.ts';
import type {
   InferBeatmapSerial,
   InferBeatmapVersion,
   InferBeatmapWrapper,
} from '../beatmap/schema/shared/types/infer.ts';
import { globals } from '../globals.ts';
import { path } from '../shims/path.ts';
import type { IBeatmapInfoData } from './types.ts';
import type { IReadOptions } from './types.ts';
import { readDifficultyFile, readDifficultyFileSync } from './difficulty.ts';
import { readLightshowFileSync } from './lightshow.ts';

/** @throws If the directory for a nonempty batch cannot be resolved. */
function prepareBatch<
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any>,
   TSerial extends Record<string, any>,
>(
   info: Pick<InferBeatmapWrapper<'info'>, 'difficulties'>,
   options: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
) {
   const { difficulties } = info;
   if (difficulties.length === 0) return;
   const directory = path.resolve(options.directory ?? globals.directory);

   /** @throws If the reader fails to load the difficulty or its paired v4 lightshow. */
   function readEntry<TResult>(
      difficulty: IBeatmapInfoData['info'],
      read: (
         filename: IBeatmapInfoData['info']['filename'],
         options: IReadOptions<'difficulty', TVersion, TWrapper, TSerial>,
      ) => TResult,
   ): TResult {
      const [posttransformer, ...postprocesses] = [
         ...(options.load?.postprocess ?? []),
      ].reverse() as [
         (data: InferBeatmapWrapper<'difficulty'>) => TWrapper,
         ...MirrorFn<InferBeatmapWrapper<'difficulty'>>[],
      ];
      return read(difficulty.filename, {
         ...options,
         directory,
         load: {
            ...options.load,
            postprocess: [
               // Run the batch hooks before pairing so the final transform sees both files.
               ...postprocesses,
               (x) => {
                  if (x.version === 4) {
                     const light = readLightshowFileSync(difficulty.lightshowFilename, {
                        directory,
                        load: {
                           customDataOwnership: options.load?.customDataOwnership ?? 'transfer',
                        },
                     });
                     x.lightshow = light.lightshow;
                     x.lightshowFilename = light.lightshowFilename;
                  }
                  return x;
               },
               posttransformer,
            ],
         },
      });
   }

   return { difficulties, readEntry };
}

/**
 * Reads each difficulty listed in Info and returns it with its original Info entry.
 * Entries retain the order in Info. An empty list returns an empty array.
 * For a loaded v4 beatmap, this also reads its lightshow using synchronous file I/O.
 * The directory is resolved once before reading the entries.
 *
 * @throws {SyntaxError} Rejects if a difficulty or lightshow file contains invalid JSON.
 * @throws Rejects if a path cannot be resolved, a file cannot be read or loading fails
 * for any difficulty or paired lightshow. Errors from load hooks also reject the promise.
 *
 * @example
 * ```ts
 * import { readInfoFile, readFromInfo } from '@kvl/bsmap';
 *
 * const info = await readInfoFile('Info.dat', { directory: './map' });
 * const entries = await readFromInfo(info, { directory: './map' });
 * ```
 */
export async function readFromInfo<
   T extends Pick<InferBeatmapWrapper<'info'>, 'difficulties'>,
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<
      'difficulty',
      TVersion
   >,
>(
   info: T,
   options: IReadOptions<'difficulty', TVersion, TWrapper, TSerial> = {},
): Promise<IBeatmapInfoData<TWrapper>[]> {
   const batch = prepareBatch(info, options);
   if (!batch) return [];
   const { difficulties, readEntry } = batch;
   const entries: IBeatmapInfoData<TWrapper>[] = [];
   for (let i = 0; i < difficulties.length; i++) {
      const difficulty = difficulties[i];
      const beatmap = await readEntry(difficulty, readDifficultyFile<TVersion, TWrapper, TSerial>);
      entries.push({ info: difficulty, beatmap });
   }
   return entries;
}

/**
 * Reads the difficulties and v4 lightshows in Info synchronously.
 * See {@linkcode readFromInfo} for pairing and directory behavior.
 *
 * @throws {SyntaxError} If a difficulty or lightshow file contains invalid JSON.
 * @throws If a path cannot be resolved, a file cannot be read or loading fails
 * for any difficulty or paired lightshow. Errors from load hooks also propagate.
 *
 * @example
 * ```ts
 * import { readInfoFileSync, readFromInfoSync } from '@kvl/bsmap';
 *
 * const info = readInfoFileSync('Info.dat', { directory: './map' });
 * const entries = readFromInfoSync(info, { directory: './map' });
 * ```
 */
export function readFromInfoSync<
   T extends Pick<InferBeatmapWrapper<'info'>, 'difficulties'>,
   TVersion extends InferBeatmapVersion<'difficulty'>,
   TWrapper extends Record<string, any> = InferBeatmapWrapper<'difficulty'>,
   TSerial extends Record<string, any> = InferBeatmapSerial<
      'difficulty',
      TVersion
   >,
>(
   info: T,
   options: IReadOptions<'difficulty', TVersion, TWrapper, TSerial> = {},
): IBeatmapInfoData<TWrapper>[] {
   const batch = prepareBatch(info, options);
   if (!batch) return [];
   const { difficulties, readEntry } = batch;
   const entries: IBeatmapInfoData<TWrapper>[] = [];
   for (let i = 0; i < difficulties.length; i++) {
      const difficulty = difficulties[i];
      const beatmap = readEntry(difficulty, readDifficultyFileSync<TVersion, TWrapper, TSerial>);
      entries.push({ info: difficulty, beatmap });
   }
   return entries;
}
