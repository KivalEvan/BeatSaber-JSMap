/**
 * V4 audio timing data, referenced by `audioDataFilename` in Info.dat.
 */
export interface IAudio {
   version: '4.0.0';
   songChecksum: string;
   /**
    * Total number of audio samples.
    *
    * **Type:** `i32`
    */
   songSampleCount: number;
   /**
    * Audio sample rate in hertz.
    *
    * **Type:** `i32`
    */
   songFrequency: number;
   /** Beat-to-sample regions used to calculate tempo. */
   bpmData: IAudioBPM[];
   /** Loudness regions measured in LUFS. */
   lufsData: IAudioLUFS[];
}

/**
 * A tempo region with sample indices and beat boundaries.
 *
 * @example One second at 120 BPM with a sample rate of 44100 Hz.
 * ```ts
 * const region: IAudioBPM = { si: 0, ei: 44100, sb: 0, eb: 2 };
 * ```
 */
export interface IAudioBPM {
   /**
    * Start sample index.
    *
    * **Type:** `i32`
    */
   si: number;
   /**
    * End sample index.
    *
    * **Type:** `i32`
    */
   ei: number;
   /**
    * Start beat.
    *
    * **Type:** `f32`
    */
   sb: number;
   /**
    * End beat.
    *
    * **Type:** `f32`
    */
   eb: number;
}

/**
 * A loudness region with sample-index boundaries.
 */
export interface IAudioLUFS {
   /**
    * Start sample index.
    *
    * **Type:** `i32`
    */
   si: number;
   /**
    * End sample index.
    *
    * **Type:** `i32`
    */
   ei: number;
   /**
    * Loudness in LUFS.
    *
    * **Type:** `f32`
    */
   l: number;
}
