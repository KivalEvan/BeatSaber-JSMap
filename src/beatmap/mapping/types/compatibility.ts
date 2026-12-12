/** Options for checking a wrapper against a target format. */
export interface ICompatibilityOptions {
   /**
    * Enable compatibility checks.
    *
    * @default true
    */
   enabled: boolean;
   /** Select which findings throw instead of being reported. */
   throwOn: {
      /**
       * Throw for incompatible objects, including custom events dropped by conversion.
       *
       * @default true
       */
      incompatibleObject?: boolean;
      /**
       * Throw if the object requires Mapping Extensions to function.
       *
       * @default false
       */
      mappingExtensions?: boolean;
   };
}
