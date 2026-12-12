/**
 * Schema for v2 `Special Events Keyword Filters Keywords`.
 */
export interface ISpecialEventsKeywordFiltersKeywords {
   /**
    * **Type:** `string`
    */
   _keyword?: string;
   /**
    * **Type:** `i32[]` ({@linkcode [schema].EventType | EventType})
    */
   _specialEvents?: number[];
}
