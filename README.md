# Beat Saber JS Map

A general-purpose Beat Saber scripting library written in
[TypeScript](https://www.typescriptlang.org/) with typed beatmap schemas and built-in utilities.

It is designed to be simple and familiar with traditional scripting with barely hidden layer of
abstraction. It is optimised for speed with minimal compromise allowing for faster work iteration.

> [!WARNING]
>
> API changes, structural changes, or game updates that require restructuring may result in breaking
> changes in future update. Many work has been placed in order to minimise the breakage on minor
> version update.

## Features

- **Beatmap schemas** for v4.1.0, v3.3.0, v2.6.0 and legacy v1.5.0 difficulties.
- **Version-agnostic wrapper** so you can use `note.time` whether the file calls it `_time` or `b`.
- **Partial object creation** for notes, walls, events and event boxes. Set the fields you need and
  let `bsmap` fill in the rest.
- **Mod support** for Chroma, Cinema, Noodle Extensions and Mapping Extensions.
  - [Extensions](./GUIDE.md#extensions) include helpers for colours, tracks and animations.
- **Tree-shakeable modules** for importing just the utilities or schemas you use.
- **Built-in utilities** for maths, colour, easing and seeded randomness.
- **Customisable validation and optimisation** when saving your beatmaps.

## Prerequisite

- Any supported JavaScript runtime. The example below works with [Node.js](https://nodejs.org/),
  [Bun](https://bun.sh/) or [Deno](https://deno.com/).
- Basic JavaScript or TypeScript knowledge. You can write your entire script in JavaScript.

## Getting Started

Create `script.js` in your map folder. Replace `ExpertStandard.dat` with your difficulty filename.

```js
import * as bsmap from 'bsmap';

const map = bsmap.readDifficultyFileSync('ExpertStandard.dat');
// Edit map.difficulty here.
bsmap.writeDifficultyFileSync(map, { filename: 'ExpertStandard.copy.dat' });
```

Open a terminal in your map folder. Pick your runtime, install
[`bsmap` from npm](https://www.npmjs.com/package/bsmap) once, then run the script.

| Runtime | Install              | Run                                                 |
| ------- | -------------------- | --------------------------------------------------- |
| Node.js | `npm install bsmap`  | `node script.js`                                    |
| Bun     | `bun add bsmap`      | `bun script.js`                                     |
| Deno    | `deno add npm:bsmap` | `deno run --allow-read=. --allow-write=. script.js` |

This saves an optimised copy as `ExpertStandard.copy.dat`. The original stays untouched. To
overwrite it, use `bsmap.writeDifficultyFileSync(map)` instead.

`bsmap` detects the format when reading and keeps the major version by default. For example, a v2.2
difficulty saves as v2.6.

For more examples, see the [scripting guide](./GUIDE.md) or have a look through
[my mapping scripts](https://github.com/KivalEvan/BeatSaber-MappingScript). Some older scripts use
earlier versions of the library.

### Importing

The npm package supports ES modules and CommonJS. We also publish
[`@kvl/bsmap` on JSR](https://jsr.io/@kvl/bsmap). The [import guide](./GUIDE.md#importing) shows how
to use either package and import [individual modules](./GUIDE.md#individual-modules).

### Runtime

Node.js, Bun and Deno can read and write files directly. If you keep your scripts outside the map
folder, set [`bsmap.globals.directory`](./GUIDE.md#loading--saving) before reading or writing. See
the guide for [how file writes work](./GUIDE.md#how-file-writes-work) and
[custom shims](./GUIDE.md#custom-filesystem-and-path-shims).

### Browser

Use `loadDifficulty` and `saveDifficulty` to work with JSON in memory. Bundlers such as Vite can use
the npm package without Node.js polyfills.

## Development

We use [Deno](https://deno.com/) to develop, test and build the library. Run `deno task check` to
check the public entry points, `deno task test:serial` to run the tests and `deno task npm` to build
the npm package. Report issues or open a pull request on
[GitHub](https://github.com/KivalEvan/BeatSaber-JSMap).

### Guidelines

#### Styling & Documentation

- Format with `deno fmt` and keep the existing `deno.json` settings.
- Use camelCase filenames and prefix public interfaces with `I`.
- Document public exports and fields with JSDoc. Include examples for functions and methods.

#### Coding

- Use function declarations at the top level. Prefer types and generics over concrete classes in
  public signatures.
- Use named ES module exports. Avoid circular imports and URL imports. Use `node:` for built-ins.
- Keep new dependencies in examples, extensions or tests. Vendor dependencies must work across
  supported platforms.

## Planned

- Expand JSDoc coverage.
- Extract more class methods into standalone functions.
- Add more Chroma and Noodle Extensions helpers.

## Known Issue

Converting between [beatmap formats](./BEATMAP.md#game-compatibility) can lose data. For example, v3
and v4 have no field for a v2 bomb's cut direction.
[Check compatibility](./GUIDE.md#checking-a-difficulty-export) before converting between versions.

## Credits & References

- [HSV conversion algorithm](https://axonflux.com/handy-rgb-to-hsl-and-rgb-to-hsv-color-model-c)
- [CIE-L\*ab and Delta E2000 algorithm](https://www.easyrgb.com/)
- Uninstaller for the note swing detection algorithm and [Qwasyx](https://github.com/Qwasyx/) for
  improving it
- [OfficialMECH](https://github.com/officialMECH) for improving and maintaining the codebase
- [Top_Cat](https://github.com/Top-Cat/) for math guidance
- Others for helpful feedback & indirect contribution
