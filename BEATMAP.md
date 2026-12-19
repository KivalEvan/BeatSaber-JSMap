# Beat Saber Beatmap Schema

## Introduction

JSMap uses version-independent wrappers for Info, AudioData, and Beatmap files. A Beatmap wrapper
contains difficulty and lightshow data. Versioned schema types describe the serialized JSON fields.
For the game formats, see the
[BSMG map format reference](https://bsmg.wiki/mapping/map-format.html).

## Version and Conversion

Loading without a target version uses the detected source version. Saving without a target version
uses the wrapper version. Saving optimizes the serialized output by default. A different target
version also converts the wrapper in place.
[Check compatibility](./GUIDE.md#checking-a-difficulty-export) before converting a difficulty if the
target format cannot represent all of its data.

```ts
import { loadDifficulty, saveDifficulty, type v3 } from 'bsmap';

const source: v3.IDifficulty = {
   version: '3.3.0',
   colorNotes: [{ b: 4, x: 1, y: 0, c: 0, d: 1 }],
};
const beatmap = loadDifficulty(source, 3);
beatmap.difficulty.colorNotes[0].time = 8;
const output = saveDifficulty(beatmap, 3);
```

## Game compatibility

Beat Saber 1.47.0 uses `Info.dat` to find the files. Each difficulty's version determines how the
game reads it. These rules apply regardless of your JSMap version.

| Difficulty | Info to use | Where the game reads lighting                |
| ---------- | ----------- | -------------------------------------------- |
| v1 or v2   | v2 or v4    | Events in the difficulty                     |
| v3         | v2 or v4    | Events and event boxes in the difficulty     |
| v4         | v4          | The v4 file named by `lightshowDataFilename` |

A v4 difficulty needs the AudioData file named by `audio.audioDataFilename`. A v2 `BPMInfo.dat`
cannot replace it. Without a separate lightshow, the game can use fallback lighting. For v3 and
earlier difficulties, the game ignores a separate lightshow even with v4 Info.

### Legacy Info

JSMap's v1 Info format uses `songName` and `difficultyLevels` without a version field. The game
expects a different v1 layout with `_difficultyBeatmaps`. Adding `_version` alone will not work.

- **Exporting JSMap's legacy Info.** Use `saveInfo(info, 2)` and check that the song and difficulty
  filenames match the files on disk.
- **Importing the game's v1 Info.** Convert the Info file to v2 before loading it in JSMap. Group
  the difficulties under `_difficultyBeatmapSets`. Loading the original file directly can leave the
  difficulty list empty.

### SongCore

Two differences matter when editing older maps for SongCore 3.17.0.

- **Event type 10.** In v2 difficulties older than 2.5.0, JSMap and the base game read `_type: 10`
  as a BPM change.
  [SongCore keeps it as lighting](https://github.com/Kylemc1413/SongCore/blob/6033363ea10ca5eec705a1d1ab93d966e74db235/source/SongCore/Hooks/YeetLegacyBpmEventsHook.cs#L10-L31).
  Check these events before loading an old map. If they control lights, preserve them as basic
  events when migrating to v2.6. A normal v2 round trip through JSMap writes them as BPM events
  (`_type: 100`), which can change note timing.
- **Version keys.** Use only `_version` for v2 difficulties and `version` for v3 and v4. With both
  keys present, JSMap and the game prefer `_version`.
  [SongCore scans the JSON in order](https://github.com/Kylemc1413/SongCore/blob/6033363ea10ca5eec705a1d1ab93d966e74db235/source/SongCore/Hooks/BeatmapVersionDetectionHook.cs#L28-L50)
  and can choose a different version.

### Environments

- The Info version does not restrict the environment. The difficulty needs lighting that the
  environment supports.
- Missing or unrecognized environments fall back to `DefaultEnvironment`.
- A v2 difficulty can light a v3 environment that supports basic events.

## Differences

The following tables describe schema features and the module's support classification.

Legend:

- ✅ : Compatible
- ⚠️ : Partial (require interpretation or mods)
- ❌ : Unavailable or unsupported

### Info

|                            | v4 (4.0.1)              | v2 (2.1.0)                                                   | v1 (legacy)           |
| -------------------------- | ----------------------- | ------------------------------------------------------------ | --------------------- |
| Audio Data File            | ✅                      | ⚠️ Exist as BPMInfo.dat; not required                        | ❌                    |
| Audio LUFS                 | ✅                      | ❌                                                           | ❌                    |
| Audio Offset               | ❌                      | ⚠️ Deprecated; buggy feature                                 | ❌                    |
| Audio Shuffle              | ❌                      | ⚠️ Deprecated                                                | ❌                    |
| Song Preview File          | ✅                      | ❌                                                           | ❌                    |
| Base Environment           | ❌                      | ✅                                                           | ⚠️ No 360 environment |
| Environment List           | ✅                      | ✅                                                           | ❌                    |
| Color Scheme List          | ⚠️ Use hex string       | ⚠️ Has singular toggle override                              | ❌                    |
| Beatmap Level Author       | ✅                      | ⚠️ Singular string, exist on root; apply to all difficulties | ❌                    |
| Beatmap Characteristic     | ✅                      | ⚠️ Grouped                                                   | ✅                    |
| Beatmap Environment Index  | ✅                      | ✅                                                           | ❌                    |
| Beatmap Color Scheme Index | ✅                      | ✅                                                           | ❌                    |
| Beatmap Lightshow File     | ✅ Only with v4 Beatmap | ❌                                                           | ❌                    |

### Audio Data

|                | v4 (4.0.0) | v2 (2.0.0) |
| -------------- | ---------- | ---------- |
| Audio Checksum | ✅         | ❌         |
| LUFS           | ✅         | ❌         |

### Difficulty

|                                        | v4 (4.1.0)                   | v3 (3.3.0)               | v2 (2.6.0)                          | v1 (1.5.0)                          |
| -------------------------------------- | ---------------------------- | ------------------------ | ----------------------------------- | ----------------------------------- |
| BPM Event                              | ❌ Uses v4 Audio Data        | ✅\*                     | ⚠️ Part of basic event\*            | ❌                                  |
| Color Note                             | ✅                           | ✅                       | ⚠️ No angle offset                  | ⚠️ No angle offset                  |
| Bomb Note                              | ⚠️ No direction              | ⚠️ No direction          | ✅                                  | ✅                                  |
| Arc                                    | ✅                           | ✅                       | ⚠️ Supported unofficially           | ❌                                  |
| Chain                                  | ✅                           | ✅                       | ❌                                  | ❌                                  |
| Obstacle                               | ✅                           | ⚠️ Vanilla only up to 2y | ⚠️ Fixed full/crouch wall types     | ⚠️ No type                          |
| Rotation Event                         | ❌ Use object lanes          | ✅                       | ⚠️ Fixed value; part of basic event | ⚠️ Fixed value; part of basic event |
| NJS Event                              | ✅                           | ❌                       | ❌                                  | ❌                                  |
| Waypoint                               | ❌ All below in v4 Lightshow | ✅                       | ✅                                  | ❌                                  |
| Basic Event                            | ❌                           | ✅                       | ✅                                  | ⚠️ No float value                   |
| Color Boost Event                      | ❌                           | ✅                       | ⚠️ Part of basic event              | ⚠️ Part of basic event              |
| FX Event Box Group                     | ❌                           | ✅                       | ❌                                  | ❌                                  |
| Light Color Event Box Group            | ❌                           | ⚠️ No transition         | ❌                                  | ❌                                  |
| Light Rotation Event Box Group         | ❌                           | ✅                       | ❌                                  | ❌                                  |
| Light Translation Event Box Group      | ❌                           | ✅                       | ❌                                  | ❌                                  |
| Event Types for Keywords               | ❌                           | ✅                       | ✅                                  | ❌                                  |
| Use Normal Events as Compatible Events | ❌                           | ✅                       | ❌                                  | ❌                                  |

\* BPM events are not affected nor added by v4 Info/Audio Data

### Lightshow

Beat Saber loads standalone lightshows in v4 format. The v3 column describes lighting embedded in
the difficulty file.

|                                        | v4 (4.0.0) | v3 (3.x.x) |
| -------------------------------------- | ---------- | ---------- |
| Waypoint                               | ✅         | ❌         |
| Use Normal Events as Compatible Events | ✅         | ❌         |

## Handlings

How module currently handles the differences, especially for deserialisation, conversion and
serialisation.

Legend:

- Empty : Nothing
- ⚠️ : Restructured/Renamed
- ❌ : Removed/Ignored

### Info

|                            | v4 (4.0.1)                            | v2 (2.1.0)                                               | v1 (legacy)           |
| -------------------------- | ------------------------------------- | -------------------------------------------------------- | --------------------- |
| Audio Data File            |                                       | ⚠️ Exist as BPMInfo.dat; not required                    | ❌                    |
| Audio LUFS                 |                                       | ❌                                                       | ❌                    |
| Audio Offset               | ❌                                    | ⚠️ Exist; unused                                         | ❌                    |
| Audio Shuffle              | ❌                                    | ⚠️ Exist; unused                                         | ❌                    |
| Song Preview File          |                                       | ❌                                                       | ❌                    |
| Base Environment           | ❌ Uses first instance of environment |                                                          | ⚠️ Ignore missing 360 |
| Environment List           |                                       |                                                          | ❌                    |
| Color Scheme List          | ⚠️ Gracefully convert hex             | ⚠️ Assume every override is enabled/disabled             | ❌                    |
| Beatmap Level Author       |                                       | ⚠️ Exist only in Mapper Level Author, separated by comma | ❌                    |
| Beatmap Characteristic     |                                       | ⚠️ Separated on deserialise, grouped on serialise        |                       |
| Beatmap Environment Index  |                                       |                                                          | ❌                    |
| Beatmap Color Scheme Index |                                       |                                                          | ❌                    |
| Beatmap Lightshow File     |                                       | ❌                                                       | ❌                    |

### Audio Data

|                | v4 (4.0.0) | v2 (2.0.0) |
| -------------- | ---------- | ---------- |
| Audio Checksum |            | ❌         |
| LUFS           |            | ❌         |

### Difficulty

|                                        | v4 (4.1.0)                   | v3 (3.3.0)                                         | v2 (2.6.0)                               | v1 (1.5.0)                                |
| -------------------------------------- | ---------------------------- | -------------------------------------------------- | ---------------------------------------- | ----------------------------------------- |
| BPM Event                              | ❌ Uses v4 Audio Data        |                                                    |                                          | ❌                                        |
| Color Note                             |                              |                                                    | ⚠️ Reinterpret as modded value           | ⚠️ Reinterpret as modded value            |
| Bomb Note                              | ⚠️ Ignored direction         | ⚠️ Ignored direction                               |                                          | ⚠️ Ignored direction                      |
| Arc                                    |                              |                                                    | ⚠️ Preserves `_sliders` data             | ❌                                        |
| Chain                                  |                              |                                                    | ❌                                       | ❌                                        |
| Obstacle                               |                              |                                                    | ⚠️ Fixed wall types or modded dimensions | ⚠️ Pos Y and height interpreted from type |
| Rotation Event                         | ⚠️ Optional legacy cleanup   |                                                    | ⚠️ Reinterpret as modded value           | ⚠️ Reinterpret as modded value            |
| Waypoint                               | ❌ All below in v4 Lightshow |                                                    |                                          | ❌                                        |
| NJS Event                              |                              | ❌                                                 | ❌                                       | ❌                                        |
| Basic Event                            | ❌                           |                                                    |                                          | ⚠️ Default float value of 1               |
| Color Boost Event                      | ❌                           |                                                    |                                          |                                           |
| FX Event Box Group                     | ❌                           |                                                    | ❌                                       | ❌                                        |
| Light Color Event Box Group            | ❌                           | ⚠️ Easing and previous interpreted from transition | ❌                                       | ❌                                        |
| Light Rotation Event Box Group         | ❌                           |                                                    | ❌                                       | ❌                                        |
| Light Translation Event Box Group      | ❌                           |                                                    | ❌                                       | ❌                                        |
| Event Types for Keywords               | ❌                           |                                                    |                                          | ❌                                        |
| Use Normal Events as Compatible Events | ❌                           |                                                    | ❌                                       | ❌                                        |

\* BPM events are not affected nor added by v4 Info/Audio Data

### Lightshow

|                                        | v4 (4.0.0) | v3 (3.x.x) |
| -------------------------------------- | ---------- | ---------- |
| Waypoint                               |            | ❌         |
| Use Normal Events as Compatible Events |            | ❌         |

## Conversion limits

The [BSMG map-format reference](https://bsmg.wiki/mapping/map-format.html) defines the vanilla
formats. Mod custom data follows the relevant mod specification.

v2 arcs are classified as supported unofficially because their intended format support is unclear,
even though the game can run them. Loading, saving, and conversion still preserve v2.6.0 `_sliders`
data. Data preservation does not guarantee supported gameplay.

Native v2 walls use `_type: 0` for full-height walls or `_type: 1` for crouch walls. Custom vertical
bounds require Mapping Extensions' packed `_type` encoding. v2 has no native type-2 wall or obstacle
`_lineLayer` and `_height` fields.

The wiki's v2.6.0 free-wall example does not match Beat Saber 1.45.1's v2 loader.

v4 rotation events are completely unsupported. Do not add `spawnRotations` or `spawnRotationsData`
to v4 beatmaps. Use per-object lane rotations instead.

The library keeps these fields only for optional cleanup of older maps that incorrectly used them.
Cleanup can transfer event-only data into object rotations when saving as v4.1. Arc and chain heads
and tails use their respective beats. This is not a v4 gameplay feature or a required migration.

For this legacy cleanup, execution time comes from `spawnRotationsData.t`, not the library's former
`e` spelling. Cleanup rejects legacy events mixed with nonzero native object lanes because no
precedence is defined. The game ignores the legacy tables. Current-v4 conversion preserves existing
endpoint lanes and NJS events.

Only v4 can store NJS events. Saving a difficulty with NJS events as v1, v2 or v3 fails by default,
even when the map uses Mapping Extensions. Allowing incompatible object loss drops those events from
the output.

Converting v4 to v1, v2 or v3 builds one global rotation timeline from native object lanes. Slider
heads and tails use their own beats, and lanes that differ by a full turn are equivalent. If objects
or slider endpoints need different rotations at the same beat, conversion rejects them before
changing the wrapper. It does not generate mod overrides to resolve the conflict.

Authored mod overrides stay in custom data and do not set the vanilla lane or rotation event value.
The v1 and v2 serializers encode -60° as the vanilla event value `0`. Angles outside the fixed event
table use Mapping Extensions `_value` encodings.

Downgrading arbitrary note angles uses Noodle Extensions or Mapping Extensions syntax. The caller
must add the required mod to Info metadata. Difficulty conversion does not receive the Info file.
Track animation conversion distinguishes note offsets from environment, parent, and player
transforms. It converts transform positions between v2 lane units and v3 meters. Dynamic position
modifiers, mixed note/transform track arrays, and independent transform/offset properties can
require manual conversion and produce explicit errors. Shared actor tracks and parent/player
composition remain unverified in the game.

In [legacy v1 Info](#legacy-info), the `oneSaber` flag supplies the characteristic only when a
difficulty does not specify one. Legacy audio filenames and editor BPM markers survive supported
conversions. Difficulty BPM and NJS defaults still require explicit serializer polyfills when saving
v1.
