import { remapDedupe } from '../../../helpers/optimize.ts';
import { referenceRows, resolveIndexed } from '../../shared/_lookup.ts';
import { isRecord, stableJsonKey } from '../../../../utils/misc/json.ts';

type TableKey<T> = Extract<
   {
      [K in keyof T]-?: NonNullable<T[K]> extends unknown[] ? K : never;
   }[keyof T],
   string
>;

/** Most serialized rows have the same fields. Use the first row's order for the whole table. */
function createRowKey(rows: unknown[]) {
   if (rows.length < 2 || !isRecord(rows[0]) || Array.isArray(rows[0])) return stableJsonKey;
   const fields = Object.keys(rows[0]);
   return (row: unknown) => {
      if (!isRecord(row) || Array.isArray(row)) return stableJsonKey(row);
      const keys = Object.keys(row);
      if (keys.length !== fields.length) return stableJsonKey(row);

      // Reordered fields still belong to the same tuple. Different fields need the full key.
      for (let i = 0; i < fields.length; i++) {
         if (keys[i] !== fields[i] && !Object.prototype.propertyIsEnumerable.call(row, fields[i])) {
            return stableJsonKey(row);
         }
      }

      // No canonical JSON key starts with a colon.
      let key = ':';
      for (const field of fields) {
         const value = row[field];
         key += typeof value === 'number' && Number.isFinite(value) ? value : stableJsonKey(value);
         key += ',';
      }
      return key;
   };
}

class TableRemap {
   constructor(
      readonly name: string,
      private readonly source: unknown[] | undefined,
      private readonly indices: number[],
   ) {}

   has(index: number | undefined): boolean {
      return index !== undefined && this.source?.[index] != null;
   }

   /** @throws {Error} If the effective index cannot be resolved to a non-nullish row. */
   remap(original: number | undefined): number | undefined {
      if (original === undefined && this.source === undefined) return;
      const index = original === undefined ? 0 : original;
      const mapped = this.indices[index];
      if (!Number.isInteger(index) || mapped === undefined || this.source?.[index] == null) {
         resolveIndexed(this.source, index, this.name);
      }
      // The first valid table row always stays at zero. Keep its omitted spelling.
      return index === 0 ? undefined : mapped;
   }
}

type IndexKey = 'i' | 'ai' | 'ci' | 'hi' | 'ti' | 'e' | 'f';
type IndexFields = Partial<Record<IndexKey, number>>;

/** Register all tables first, then validate references before applying any changes. */
export class RemapPlan<T extends object> {
   private hasChanges = false;
   private readonly updates = new Map<IndexFields, IndexFields>();
   private readonly tables = new Map<TableKey<T>, T[TableKey<T>] | undefined>();

   constructor(private readonly data: T) {}

   /** @throws {Error} If the supplied data table is not an array. */
   table<K extends TableKey<T>>(name: K, options?: { omitEmpty?: boolean }): TableRemap {
      const source = this.data[name] as unknown[] | undefined;
      if (source !== undefined && !Array.isArray(source)) resolveIndexed(source, 0, name);
      const input = source ?? [];
      const [rows, indices] = remapDedupe(input, createRowKey(input));
      if (source && rows.length < source.length) this.hasChanges = true;
      if (options?.omitEmpty && !rows.length) this.tables.set(name, undefined);
      else if (source !== undefined) this.tables.set(name, rows as T[K]);
      return new TableRemap(name, source, indices);
   }

   /**
    * @throws {TypeError} If the non-nullish reference collection is not an array.
    * @throws {Error} If an index cannot be resolved or two references require different
    * remaps of the same field.
    */
   addRows(rows: IndexFields[] | undefined, name: string, key: IndexKey, table: TableRemap): void {
      const references = referenceRows(rows, name);
      for (let i = 0; i < references.length; i++) {
         this.add(references[i], key, table);
      }
   }

   /**
    * @throws {Error} If the index cannot be resolved or two references require different
    * remaps of the same field.
    */
   add(row: IndexFields, key: IndexKey, table: TableRemap): void {
      const mapped = table.remap(row[key]);
      if (!this.hasChanges || mapped === undefined) return;
      let fields = this.updates.get(row);
      if (fields === undefined) {
         fields = {};
         this.updates.set(row, fields);
      } else if (fields[key] !== undefined && fields[key] !== mapped) {
         throw new Error(
            `Conflicting remap of shared index "${key}" in table "${table.name}".`,
         );
      }
      fields[key] = mapped;
   }

   /**
    * An index into an untouched table must stay unchanged even on a shared row.
    *
    * @throws {Error} If a pending remap would change an index into the untouched table.
    */
   checkUnchanged(rows: IndexFields[] | undefined, name: string, key: IndexKey): void {
      if (!rows?.length || !this.updates.size) return;
      for (const row of rows) {
         const mapped = this.updates.get(row)?.[key];
         if (mapped !== undefined && mapped !== row[key]) {
            throw new Error(`Conflicting remap of shared index "${key}" in "${name}".`);
         }
      }
   }

   /** @throws {Error} If a pending remap would change a payload field on a shared table row. */
   apply(): void {
      // A shared box and event can use the same field for an index and a payload value.
      if (this.updates.size) {
         for (const [name, rows] of this.tables) {
            for (const row of (rows ?? []) as IndexFields[]) {
               const fields = this.updates.get(row);
               if (!fields) continue;
               for (const key of Object.keys(fields) as IndexKey[]) {
                  if (fields[key] !== row[key]) {
                     throw new Error(`Conflicting remap of shared data in table "${name}".`);
                  }
               }
            }
         }
      }
      for (const [row, fields] of this.updates) Object.assign(row, fields);
      for (const [name, rows] of this.tables) {
         if (rows === undefined) delete this.data[name];
         else this.data[name] = rows;
      }
   }
}
