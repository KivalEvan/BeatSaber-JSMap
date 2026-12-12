/**
 * Schema for v3 `Basic Event Types For Keywords`.
 */
export interface IBasicEventTypesForKeywords {
   /**
    * Keyword of basic event types for keywords.
    *
    * **Type:** `string`
    */
   k?: string;
   /**
    * Event type of basic event types for keywords.
    *
    * **Type:** `i32[]` ({@linkcode [schema].EventType | EventType})
    */
   e?: number[];
}
