import { remapDedupe } from '../../../helpers/optimize.ts';
import { referenceRows, resolveIndexed } from '../../shared/lookup.ts';
import { stableJsonKey } from '../../../../utils/misc/json.ts';

type TableKey<T> = Extract<
   {
      [K in keyof T]-?: NonNullable<T[K]> extends unknown[] ? K : never;
   }[keyof T],
   string
>;
type TableRow<T> = NonNullable<T> extends (infer Row)[] ? Row : never;

function stableTableKey(
   value: unknown,
   keys: readonly string[],
   labels: readonly string[],
): string {
   if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      return stableJsonKey(value);
   }

   const itemKeys = Object.keys(value);
   for (let i = 0; i < itemKeys.length; i++) {
      if (!keys.includes(itemKeys[i])) return stableJsonKey(value);
   }

   const row = value as Record<string, unknown>;
   let result = '{';
   let separator = '';
   for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (!Object.prototype.propertyIsEnumerable.call(row, key)) continue;

      const field = row[key];
      result += separator + labels[i];
      result += field !== null && typeof field === 'object'
         ? stableJsonKey(field)
         : JSON.stringify(field);
      separator = ',';
   }
   return result + '}';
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

   table<K extends TableKey<T>>(
      name: K,
      options?: { knownKeys?: readonly (keyof TableRow<T[K]> & string)[]; omitEmpty?: boolean },
   ): TableRemap {
      const source = this.data[name] as TableRow<T[K]>[] | undefined;
      if (source !== undefined && !Array.isArray(source)) {
         resolveIndexed(source, 0, name);
      }
      const keys = options?.knownKeys && [...options.knownKeys].sort();
      const labels = keys?.map((key) => JSON.stringify(key) + ':');
      const [rows, indices] = remapDedupe(
         source ?? [],
         keys && labels ? (row) => stableTableKey(row, keys, labels) : undefined,
      );
      if (source && rows.length < source.length) this.hasChanges = true;
      if (options?.omitEmpty && !rows.length) this.tables.set(name, undefined);
      else if (source !== undefined) this.tables.set(name, rows as T[K]);
      return new TableRemap(name, source, indices);
   }

   addRows(rows: IndexFields[] | undefined, name: string, key: IndexKey, table: TableRemap): void {
      const references = referenceRows(rows, name);
      for (let i = 0; i < references.length; i++) {
         this.add(references[i], key, table);
      }
   }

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
