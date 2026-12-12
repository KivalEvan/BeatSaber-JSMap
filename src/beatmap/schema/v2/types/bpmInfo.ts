/**
 * A range of audio samples and its corresponding beat range.
 */
export interface IBPMInfoRegion {
   /**
    * **Type:** `i32`
    */
   _startSampleIndex: number;
   /**
    * **Type:** `i32`
    */
   _endSampleIndex: number;
   /**
    * **Type:** `f32`
    */
   _startBeat: number;
   /**
    * **Type:** `f32`
    */
   _endBeat: number;
}

/**
 * Schema for v2 `BPMInfo.dat`. Each region maps sample positions to beats.
 *
 * @example
 * ```ts
 * const bpmInfo: IBPMInfo = {
 *    _version: '2.0.0',
 *    _songSampleCount: 44100,
 *    _songFrequency: 44100,
 *    _regions: [{ _startSampleIndex: 0, _endSampleIndex: 44100, _startBeat: 0, _endBeat: 2 }],
 * };
 * ```
 */
export interface IBPMInfo {
   _version: '2.0.0';
   /**
    * **Type:** `i32`
    */
   _songSampleCount: number;
   /**
    * Samples per second.
    *
    * **Type:** `i32`
    */
   _songFrequency: number;
   _regions: IBPMInfoRegion[];
}
