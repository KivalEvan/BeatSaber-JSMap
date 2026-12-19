# Guide

Start with the [quickstart](./README.md#getting-started) to read a difficulty and save a copy. This
guide covers editing maps, converting formats and using extensions.

## Examples

See [my mapping scripts](https://github.com/KivalEvan/BeatSaber-MappingScript) for complete
examples.

## Importing

The [npm package](https://www.npmjs.com/package/bsmap) uses the same ES module imports on Node.js,
Bun and Deno. It also includes TypeScript declarations.

| Setup                               | Import                                                    |
| ----------------------------------- | --------------------------------------------------------- |
| Node.js, Bun or Deno (ES modules)   | `import * as bsmap from 'bsmap';`                         |
| Node.js (CommonJS)                  | `const bsmap = require('bsmap');`                         |
| Browser with a bundler such as Vite | `import { loadDifficulty, saveDifficulty } from 'bsmap';` |

In the browser, use `loadDifficulty` and `saveDifficulty` with JSON objects in memory. The npm
package includes browser mappings so you can skip Node.js filesystem polyfills.

### JSR

We also publish [`@kvl/bsmap` on JSR](https://jsr.io/@kvl/bsmap). If you're already using that
package, you can keep your imports. Replace `bsmap` in the examples with `@kvl/bsmap` for an
installed JSR package or `jsr:@kvl/bsmap@3` for a direct Deno import. Keep the same subpaths.

```ts
import * as bsmap from 'jsr:@kvl/bsmap@3';
import { lerp } from 'jsr:@kvl/bsmap@3/utils/math';
```

For a standalone Deno script, run `deno run --allow-read=. --allow-write=. script.ts` in the map
folder. You can also use `deno add jsr:@kvl/bsmap@3` to configure the package locally.

### Individual modules

Import only the modules you use to keep bundles small. This is especially useful with CommonJS,
which loads all exports of a module when you call `require`.

```ts
import { wrapper } from 'bsmap/schema';
import { lerp } from 'bsmap/utils/math';

const note = wrapper.createColorNote({ time: lerp(0.5, 0, 4) }); // Beat 2
```

- Use `/utils` for all utilities or choose `/utils/math`, `/utils/colors` or `/utils/misc`. These
  imports skip the file helpers.
- Use `/schema/v3` for v3 schemas such as `ColorNoteSchema` and `/types` for types such as
  `Vector3`.
- For class methods, see [optional class adapters](#optional-class-adapters).

## Migration

### Upgrading to 3.2.0

#### Changes to existing scripts

- **Noodle coordinates.** Each axis of `_position`, `coordinates` and `tailCoordinates` can be
  missing or `null`. Use `coordinates?.[0] ?? fallbackX` to preserve a valid zero. The position
  getters return `null` for incomplete pairs. Use `resolveNoodleExtensionsPosition(note)` for a
  complete start position with grid defaults.
- **Vivify cameras.** Put settings directly in `d.properties` for `SetCameraProperty` and
  `CreateCamera`. Remove any extra `properties` layer. Use one RGB or RGBA array for
  `backgroundColor`. To reset a setting, pass `null`. Omit it to leave it unchanged.
- **Chroma light IDs.** A component's `lightID` can be `null`. Use `lightID ?? fallback` to keep an
  explicit ID of `0`.
- **Cached timing.** After changing `TimeProcessor.bpm` or `offset`, read `change` and `timescale`
  again. Previously saved rows can be stale.

#### If a call now throws

- **Exporting to another version.** [Check the source difficulty](#checking-a-difficulty-export)
  before saving either file. Convert or remove unsupported custom events. Keep v4 if you need NJS
  events or different lane rotations at the same beat.
- **Custom events.** If both lists contain events, reconcile them before converting between v2 and
  v3/v4. Use `_customEvents` for v2 and `customEvents` for v3/v4.
- **Audio timing.** `AudioData.fromBpmEvents` and `getBpmEvents` throw `RangeError` for invalid
  timing. Use a positive, finite sample rate and BPM. Order events by increasing beat and make sure
  each region spans at least one sample.
- **Validation.** Pass a synchronous validator to `schemaCheck`. Fix fatal issues even if they fall
  beyond the first 100 reported issues.
- **Generated objects.** Use nonnegative integers for repeats, slices and point counts. Give
  `LightMapper` a positive integer step and a pulse interval large enough to advance the beat.
- **Deduplication.** Fix invalid indices before saving. If a shared object needs two different
  indices, give each use its own copy.

### Upgrading to 3.0.0

#### Imports and custom shims

- Import environment tables such as `EnvironmentRename` from `bsmap/environment`.
- Import classes such as `ColorNote` from `bsmap/extensions/core`.
- If you supply [custom filesystem and path shims](#custom-filesystem-and-path-shims), add `rename`,
  `renameSync`, `unlink`, `unlinkSync`, `dirname` and `join`.

#### Schema serialization

Schema modules no longer export schema-container objects. The public API no longer exports
`ISchemaContainer` or the version-prefixed `V1...Container`, `V2...Container`, `V3...Container`, and
`V4...Container` aliases.

The v4 data-container types, such as `IV4ColorNoteContainer`, remain available.

Replace container method calls with standalone functions. Import functions from a versioned schema
subpath, or use the version-prefixed aliases from `bsmap/schema`.

Before:

```ts
import { V4ColorNoteContainer } from 'bsmap/schema';

const serial = V4ColorNoteContainer.serialize(note);
const wrapper = V4ColorNoteContainer.deserialize(serial);
```

After:

```ts
import { deserializeV4ColorNote, serializeV4ColorNote } from 'bsmap/schema';

const serial = serializeV4ColorNote(note);
const wrapper = deserializeV4ColorNote(serial);
```

The old `infoSchemaMap`, `audioDataSchemaMap`, `difficultySchemaMap`, and `lightshowSchemaMap` maps
are replaced by direction-specific maps. Use these exported names:

- Serializer maps: `infoSerializerMap`, `audioDataSerializerMap`, `difficultySerializerMap`, and
  `lightshowSerializerMap`.
- Deserializer maps: `infoDeserializerMap`, `audioDataDeserializerMap`, `difficultyDeserializerMap`,
  and `lightshowDeserializerMap`.

These maps are exported from the root package.

`serializeBeatmap` returns schema data. `optimizeBeatmap` modifies that data in place using its
cleanup configuration. Eligible v3/v4 data objects are replaced by default. The normal save
functions handle serialization and optimization automatically.

#### Number formatting

`formatNumber` is removed. The old helper grouped the integer part of `number.toString()` and kept
the fractional text unchanged.

Use the built-in `Intl.NumberFormat` for grouped output:

```ts
const formatNumber = new Intl.NumberFormat('en-US', {
   maximumFractionDigits: 20,
}).format;

formatNumber(12345678); // '12,345,678'
```

The default formatter rounds to three fractional digits. Set `maximumFractionDigits` when you need
more fractional digits. Select another locale when you need different separators.

#### Version lookup

`retrieveVersion` returns the raw version value as `unknown`. It returns the own `_version` value
first, then the own `version` value, and returns `undefined` when neither key exists.

This precedence differs from the old nullish fallback. The old function returned a string or `null`.
The new function keeps `null`, non-string values, and an own `_version` value of `undefined`:

```ts
retrieveVersion({ _version: null, version: '2.0.0' }); // null
retrieveVersion({ _version: 42, version: '2.0.0' }); // 42
retrieveVersion({}); // undefined
```

Validate string values with `parseMajorVersion` before you use the major version:

```ts
const rawVersion = retrieveVersion(json);
if (typeof rawVersion !== 'string') {
   throw new TypeError('Expected a version string');
}

const majorVersion = parseMajorVersion(rawVersion);
if (majorVersion === undefined) {
   throw new Error('Malformed version');
}
```

## Namespaces

Use `import * as bsmap from 'bsmap'` to explore the library. Type `bsmap.` and press `Ctrl+Space` in
your editor to see suggestions. Try `bsmap.wrapper` for object factories or `bsmap.v3` for v3
schemas. You can also import individual helpers by name.

```ts
import { deepCopy, pRandom } from 'bsmap';
```

## Loading & Saving

Read and write options are available as `IReadOptions` and `IWriteOptions` from the root package.
The first two type arguments specify the file type and target version.

```ts
import {
   globals,
   type IReadOptions,
   type IWriteOptions,
   readDifficultyFile,
   readDifficultyFileSync,
   readInfoFileSync,
   writeDifficultyFile,
   writeDifficultyFileSync,
   writeInfoFileSync,
} from 'bsmap';

const info = readInfoFileSync();

// Without a target version, the wrapper keeps the source version.
const data = readDifficultyFileSync('HardStandard.dat');

// Request v2 when reading a known v2 map from another directory.
const input: IReadOptions<'difficulty', 2> = { directory: './other-map' };
const data2 = await readDifficultyFile('ExpertStandard.dat', 2, input);
```

```ts
writeInfoFileSync(info, { filename: 'Info.copy.dat' });
writeDifficultyFileSync(data, { filename: 'HardStandard.copy.dat' });

const output: IWriteOptions<'difficulty', 2> = {
   directory: './other-map',
   filename: 'ExpertStandard.copy.dat',
};
await writeDifficultyFile(data2, 2, output);
```

Without a `filename` override, the writer uses the filename stored on the wrapper. You can change it
before writing.

```ts
data.filename = 'ExpertPlusStandard.dat';
```

Paths are relative to the directory where you run the script. If you keep your scripts outside the
map folder, set the default directory before reading or writing files.

```js
import * as bsmap from 'bsmap';

bsmap.globals.directory = './maps/MySong';
```

V3 difficulties include lighting in `data.lightshow`. For a v4 lightshow, read and write the file
named by `lightshowDataFilename` in Info with `readLightshowFileSync` and `writeLightshowFileSync`.

> [!IMPORTANT]
>
> An explicit `directory` overrides `globals.directory`. `readFromInfo` and `readFromInfoSync`
> resolve the directory once per batch, including any paired v4 lightshows. Changing
> `globals.directory` during a batch affects subsequent calls.

> [!TIP]
>
> **To new coder:** Windows typically uses `\` instead of `/` in path, this actually means escape
> character in programming world and would result in error. You may need to change the slash or
> escape character.

### Checking a difficulty export

Call `compatibilityCheck` on the original difficulty before changing versions. It previews the
conversion without changing the wrapper. Serialization, optimization and JSON validation happen
during the save.

```ts
import { compatibilityCheck, saveDifficulty } from 'bsmap';

const compatibility = { enabled: true, throwOn: { mappingExtensions: true } };
compatibilityCheck('difficulty', data, 2, compatibility);
const legacy = saveDifficulty(data, 2, { validate: { compatibility } });
```

The example also rejects values that require Mapping Extensions. By default those values are
allowed, but other checks still apply. For example, saving a v4 difficulty with NJS events as v3
still fails.

**Saving a lightshow to another version also converts the shared difficulty.** Both saves reject
custom events the converter would drop. For example, a v2 difficulty cannot keep Vivify's
`DestroyObject`. Even supported events can lose individual fields.

V2 fog is global. When exporting to v2, JSMap converts one Chroma fog track to `AssignFogTrack` and
`AnimateTrack` events. Keep v3 if you need separate fog targets.

Set `validate.compatibility.throwOn.incompatibleObject` to `false` only if you accept losing
incompatible data. This also allows other losses, such as NJS events. It cannot resolve
[conflicting rotations](./BEATMAP.md#conversion-limits).

A successful cross-version save changes the wrapper in place. If the save fails, JSMap undoes its
built-in conversion and sorting. This does not undo your callbacks or a later file write. Converting
on load or calling `toV2Beatmap` directly can still discard data before a save.

### Fast optimization mode

V3/v4 difficulty and lightshow optimization uses `fastMode: true` by default, both directly and
during saving. This can reduce time and memory use without changing the JSON output. Fast mode
replaces eligible schema data objects, so external references to that data become stale.

Speed gains depend on the data and cleanup options. With `purgeZeros: false`, fast mode can take
longer than in-place cleanup.

If you retain references to individual schema data objects, disable fast mode:

```ts
const serial = saveDifficulty(data, 4, { optimize: { fastMode: false } });
```

Pass `fastMode: false` in the cleanup options for direct `optimizeBeatmap` or schema optimizer
calls. Fast mode keeps the root and arrays in place and does not copy nested custom data. Existing
deduplication can still replace data arrays. Internal aliases are preserved. Custom serializer and
optimizer overrides receive the same mode option during saving. Other schema versions and file types
keep their existing cleanup behavior.

## Beatmap Objects

Use primitive `IWrap*` objects for beatmap data. The `create*` factories create these objects with
default values. Read and load functions already return primitive objects. Do not wrap their results
for normal editing, conversion, saving, patching, or extension use.

### Create and Edit Objects

Import the `wrapper` namespace to create primitive objects. Then assign properties and add objects
to the relevant array.

```ts
import { wrapper } from 'bsmap/schema';

const note: wrapper.IWrapColorNote = wrapper.createColorNote({
   time: 2,
   posX: 1,
   posY: 0,
});
note.direction = 8;
data.difficulty.colorNotes.push(note);

const event = wrapper.createBasicEvent({ time: 2, type: 1, value: 3 });
data.lightshow.basicEvents.push(event);
```

Factories accept partial data and fill omitted fields with defaults. Create each object before you
put it into an array. This prevents accidental reuse of the same object reference.

### Copy Objects

Use `deepCopy` when you need an independent copy, including its custom data.

Custom data uses plain JSON values. Accessors, symbols, and custom prototype behavior are not part
of this contract.

```ts
const original = wrapper.createColorNote({ time: 1 });
const cloned = deepCopy(original);
cloned.time = original.time + 4;
cloned.direction = 8;
cloned.customData.color = [1, 1, 1];
```

### Optional Class Adapters

Class adapters remain available when you need their methods. Import them from `extensions/core`, not
from the root package or `beatmap/core`.

```ts
import { ColorNote } from 'bsmap/extensions/core';

const note = ColorNote.createOne({ time: 2 });
note.setAngleOffset(15);
data.difficulty.colorNotes.push(note);
```

This is a breaking import-path change. `LightMapper` is not part of `extensions/core`.

## Constants

The library provide constant variables in form of `PascalCase` or `SCREAMING_SNAKE_CASE` that can be
used to make your script slightly more readable but it is not necessarily needed.

```ts
const note = wrapper.createColorNote({
   time: 24,
   color: NoteColor.RED,
   direction: NoteDirection.ANY,
   posX: PosX.MIDDLE_LEFT,
   posY: PosY.BOTTOM,
});

data.lightshow.basicEvents.push(
   wrapper.createBasicEvent({
      time: 10,
      type: EventType.BACK_LASERS,
      value: EventLightValue.WHITE_FADE,
   }),
);
```

## Extensions

Extensions provide helpers for modcharting and other tasks through individual package subpaths. The
`heck` subpath includes Chroma, Noodle Extensions, and Vivify helpers.

```ts
import * as heck from 'bsmap/extensions/heck';
import * as selector from 'bsmap/extensions/selector';
```

### Editing across map versions

Heck helpers use v3 field names. To edit v2 and v3 maps with the same code, convert just the note,
bomb or obstacle custom data before editing and convert it back before saving. Each conversion makes
an independent copy.

```ts
import {
   calculateScore,
   convertObjectCustomData,
   getNonFakeObjects,
   readDifficultyFileSync,
} from 'bsmap';
import { removeTrack } from 'bsmap/extensions/heck';

const map = readDifficultyFileSync('ExpertPlusLawless.dat');
const objects = getNonFakeObjects(map);
for (const note of objects.difficulty.colorNotes) {
   const edit = { customData: convertObjectCustomData(note.customData, 3) };
   removeTrack(edit, 'intro');
   note.customData = convertObjectCustomData(edit.customData, map.version);
}
const score = calculateScore(objects);
```

`getNonFakeObjects` filters v2 notes, bombs and obstacles marked `_fake`. It keeps non-interactable
objects unless they are also fake. The new arrays reference the original objects, so save `map` to
keep the fakes. `convertObjectCustomData` preserves unmapped fields and rejects competing spellings
such as `_track` and `track`. It leaves fake placement, cut directions and events alone.

The Noodle position getters return `null` if either axis is missing. Pass
`resolveNoodleExtensionsPosition` to `resolveGridDistance` to use the grid for each missing axis.

### ChromaGLS custom data

GLS color events and color event boxes accept the documented
[ChromaGLS properties](https://github.com/EklipZgit/BeatSaberChromaGLS/blob/main/UsingChromaGLS.md).
Use event custom data for RGB/RGBA colors, numeric easing, and strobe controls. Put ordered
`colorDistributions` and `strobeColorDistributions` arrays on boxes, events, or both; box
instructions run first. These fields do not apply to the group itself.

```ts
import { EaseType, wrapper } from 'bsmap';

const box = wrapper.createLightColorEventBox({
   customData: { colorDistributions: ['h,-0.7,L,l'] },
   events: [{
      time: 4,
      easing: EaseType.LINEAR,
      brightness: 1,
      strobeBrightness: 0.2,
      strobeFade: 1,
      customData: {
         color: [2, 0.2, 0, 1],
         strobeColor: [0, 1, 1],
         easing: EaseType.INOUT_SINE,
         colorEasing: EaseType.LINEAR,
         easingType: 'HSV',
         strobeInterval: 1,
         strobePulseWidth: 0.2,
         strobeEasing: EaseType.IN_CUBIC,
      },
   }],
});
```

Color components are not clamped, and omitted alpha defaults to 1 in ChromaGLS. `strobeInterval` is
measured in beats per cycle. `strobePulseWidth` is a cycle fraction, defaulting to 0.5;
`strobeEasing` defaults to InOutCubic. Incoming easing belongs to the destination event; pulse
easing belongs to the active event. GLS custom easing uses numeric IDs, while basic Chroma events
use easing names.

Add `'ChromaGLS'` to the selected Info difficulty's `_requirements`, or `_suggestions` for optional
lighting, preserving existing entries. V3 is ChromaGLS's documented authoring format. JSMap also
types and preserves the same color-event and box payloads when converting between V3 and V4; in-game
V4 compatibility depends on BeatToTheFuture.

The documented ring compatibility override is `_mappedForOldRingPropogationSpeed` on Info or V2
difficulty custom data, and `mappedForOldRingPropogationSpeed` on V3 difficulty custom data. The
`Propogation` spelling is intentional. The Second's basic ring-position events already accept a
fractional `customData.step`.

## Patch

This module is not included as it is very rarely used and unstable. It contains functions to attempt
fix and alter beatmap objects that were potentially broken or contain incompatible data.

```ts
import * as patch from 'bsmap/patch';
```

## Addendum

### Custom filesystem and path shims

Deno, Node.js and Bun provide the file operations JSMap needs. Browser scripts that work with JSON
in memory can skip this section.

For another runtime, import the shims from `bsmap/shims`.

```ts
import { fs, type IShimsFileSystem, type IShimsPath, path } from 'bsmap/shims';
```

Implement `IShimsFileSystem` and `IShimsPath`, then use `Object.assign` to copy their methods onto
`fs` and `path` before calling file helpers.

| Asynchronous                   | Synchronous                        | Behaviour                                            |
| ------------------------------ | ---------------------------------- | ---------------------------------------------------- |
| `readTextFile(path)`           | `readTextFileSync(path)`           | Read text. Fail if the file is missing.              |
| `writeTextFile(path, content)` | `writeTextFileSync(path, content)` | Create or truncate a file and write text.            |
| `rename(oldPath, newPath)`     | `renameSync(oldPath, newPath)`     | Replace the destination atomically where supported.  |
| `unlink(path)`                 | `unlinkSync(path)`                 | Remove a file. Fail for a missing path or directory. |

Asynchronous methods return promises and reject on failure. Synchronous methods throw on failure.
The path methods follow `node:path` semantics for `resolve(...segments)`, `basename(path, suffix?)`,
`dirname(path)` and `join(...segments)`.

### How file writes work

JSMap writes a temporary file beside the destination, then renames it over the destination. Grant
Deno read and write access to the directory so it can create and clean up temporary files.

- Where rename is atomic, readers see either the previous file or the complete replacement. A crash
  can still lose data. The replacement gets the temporary file's permissions and inode. Renaming
  over a symlink replaces the link itself.
- Temporary names use `bsmap.<4 base36 digits>.<8 base36 digits>.tmp` (23 characters). Active names
  are unique within one module instance. Separate instances writing to the same directory can
  collide, causing a failed write or incorrect file contents.
- The Deno adapter checks for directories with `lstat` before calling `remove`. Another process can
  replace the path between those calls.

### Dependency/Modular File

If you work on several maps, you can keep shared imports in one file.

```js
// deps.js
export * from 'bsmap';
export * as heck from 'bsmap/extensions/heck';
export * as selector from 'bsmap/extensions/selector';
```

```js
// map.js
import { readDifficultyFileSync, wrapper } from './deps.js';

const data = readDifficultyFileSync('ExpertStandard.dat');
data.difficulty.colorNotes.push(wrapper.createColorNote({ time: 8 }));
```

### Typing

Use TypeScript to check the fields you supply while letting the factory fill in the defaults.

```ts
import { wrapper } from 'bsmap';

const events: Partial<wrapper.IWrapLightColorEvent>[] = [
   { color: 2 },
   { time: 0.25, brightness: 0, easing: 1 },
];
const group = wrapper.createLightColorEventBoxGroup({ boxes: [{ events }] });
```

### Logger

Logging is optional. Set the level to `TRACE` to follow a file read, `INFO` for normal output or
`NONE` to silence it.

```js
import { Logger, readDifficultyFileSync, setupLogger } from 'bsmap';

const logger = new Logger();
setupLogger(logger);
logger.setLevel(Logger.LogLevels.TRACE);
readDifficultyFileSync('ExpertStandard.dat');
logger.setLevel(Logger.LogLevels.INFO);
```

### Classic Scripting

You can still work with the raw JSON in Node.js. The first example uses the library to load and
serialise a difficulty. The second assumes a v3 file and skips validation. The TypeScript cast alone
cannot check its contents.

```ts
import { readFileSync } from 'node:fs';
import { readDifficultyFileSync, saveDifficulty, type v3 } from 'bsmap';

const data = readDifficultyFileSync('ExpertPlusStandard.dat', 3);
const processed = saveDifficulty(data, 3);
const raw = JSON.parse(readFileSync('ExpertPlusStandard.dat', 'utf8')) as v3.IDifficulty;
```

### Practices

There is neither correct nor best way to do scripting, but there are several caveats when using this
module especially surrounding data modification with references (Object, Array, etc.). Whichever
approach or paradigm you may use, it is the way it is for broader approach and "unopinionated"
without trying to be too strict on certain standards.

These practices are something you should be aware of, and it should be a second nature once you get
used to it. Not that I am advocating for these practices, but by design the module behave exactly as
you would with vanilla JS/TS scripting, so the skill is transferrable even if you do not agree with
it.

#### Object Data Transferring

If you are unfamiliar with OO programming language, almost everything in this module is an object,
meaning that you may encounter reference issue or different object inheritance behaviour. This mean
that transferring array from one to another place will cause side-effects from mutations (changing
thing in array affects another) or unexpected class behaviour being in the wrong place.

##### Object Referencing

If you plan to modify the object after transferring an object, be aware of reference issue that may
cause side-effect on 2 or more difficulty using the same object. There are advantages with current
behaviour (such as performance), but overall it is very easy to make this mistake. If you perfectly
understood what you are doing, you can ignore this.

```ts
const source = readDifficultyFileSync('HardStandard.dat', 3);
const map = readDifficultyFileSync('ExpertStandard.dat', 3);

// DON'T - 1
map.lightshow.basicEvents = source.lightshow.basicEvents;
map.lightshow.basicEvents.push(wrapper.createBasicEvent({})); // also changes the source array

// DON'T - 2
map.lightshow.basicEvents = [...source.lightshow.basicEvents];
map.lightshow.basicEvents[0].value = 1; // also changes the source event
map.lightshow.basicEvents.push(wrapper.createBasicEvent({})); // source array is unaffected

// DO - 1
map.lightshow.basicEvents = deepCopy(source.lightshow.basicEvents);
```
