/**
 * Functions for converting normalized beatmap data between versions.
 * Converters mutate and return the supplied wrapper. Clone it first if the
 * original must remain unchanged. Conversion can discard data that the target
 * format does not support.
 *
 * @module
 */

export * from './customData/object.ts';
export * from './lightGradient.ts';
export * from './oldChroma.ts';
export * from './toV1/mod.ts';
export * from './toV2/mod.ts';
export * from './toV3/mod.ts';
export * from './toV4/mod.ts';
