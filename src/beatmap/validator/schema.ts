import type { StandardSchemaV1 } from '@standard-schema/spec';
import { getLogger } from '../../logger.ts';
import type { ISchemaCheckOptions } from '../mapping/types/schema.ts';
import type { ISchemaDeclaration } from '../schema/shared/types/schema.ts';
import type { Version } from '../schema/shared/types/version.ts';
import { isRecord } from '../../utils/misc/json.ts';
import { compareVersion } from '../helpers/version.ts';

function tag(vendor?: string): string[] {
   const tags = ['helpers', 'schemaCheck'];
   if (vendor) tags.push(vendor);
   return tags;
}

interface IErrorOptions {
   vendor?: string;
   doThrow?: boolean;
}

/** Categories used to classify Standard Schema issues. */
type ThrowCategory =
   | 'unused'
   | 'missing'
   | 'nullish'
   | 'wrongType'
   | 'notInt'
   | 'notUnsigned';

/** Vendor fields used during issue classification. */
interface IVendorSchemaIssue extends StandardSchemaV1.Issue {
   readonly expected?: unknown;
   readonly input?: unknown;
   readonly kind?: unknown;
   readonly received?: unknown;
   readonly requirement?: unknown;
   readonly type?: unknown;
}

/**
 * Map an observed Valibot issue shape to its `throwOn` category.
 *
 * @returns `undefined` for unknown shapes.
 */
function classifyIssue(
   issue: StandardSchemaV1.Issue,
): ThrowCategory | undefined {
   const vendor = issue as IVendorSchemaIssue;
   const message = issue.message ?? '';

   if (vendor.type === 'strict_object' && vendor.expected === 'never') {
      return 'unused';
   }
   if (/^Invalid integer/.test(message)) return 'notInt';
   if (
      (vendor.type === 'min_value' && vendor.requirement === 0) ||
      /^Invalid value: Expected >=0\b/.test(message)
   ) {
      return 'notUnsigned';
   }
   if (message.includes('Missing required value')) return 'missing';
   if (message.includes('Mismatched version')) return 'wrongType';

   const issuePath = issue.path;
   if (issuePath) {
      const pathLength = issuePath.length;
      for (let i = 0; i < pathLength; i++) {
         if (!(i in issuePath)) continue;
         const segment = issuePath[i];
         if (
            typeof segment === 'object' &&
            segment !== null &&
            'origin' in segment &&
            segment.origin === 'key'
         ) {
            return 'missing';
         }
      }
   }

   const inputIsNullish = 'input' in vendor &&
      (vendor.input === null || vendor.input === undefined);
   if (
      inputIsNullish ||
      (typeof vendor.input === 'number' && Number.isNaN(vendor.input)) ||
      vendor.received === 'NaN'
   ) {
      return 'nullish';
   }
   if (vendor.kind === 'schema') return 'wrongType';
   return undefined;
}
/**
 * @throws {TypeError} If the issue path starts with a symbol.
 * @throws {Error} If `doThrow` is enabled for this issue.
 */
function handleError(
   issue: StandardSchemaV1.Issue,
   options: Partial<IErrorOptions>,
   errors: StandardSchemaV1.Issue[],
): void {
   const logger = getLogger();

   let path: string | undefined;
   const issuePath = issue.path;
   if (issuePath) {
      const pathLength = issuePath.length;
      const keys = new Array<PropertyKey>(pathLength);
      for (let i = 0; i < pathLength; i++) {
         if (!(i in issuePath)) continue;
         const segment = issuePath[i];
         keys[i] = typeof segment === 'object' && 'key' in segment ? segment.key : segment;
      }
      const segments = new Array<PropertyKey>(pathLength);
      for (let i = 0; i < pathLength; i++) {
         if (!(i in keys)) continue;
         const key = keys[i];
         if (i === 0) segments[i] = key;
         else if (typeof key === 'number') segments[i] = `[${key}]`;
         else segments[i] = `.${key.toString()}`;
      }
      path = '';
      for (let i = 0; i < pathLength; i++) {
         const segment = segments[i];
         if (typeof segment === 'symbol') {
            throw new TypeError('Cannot convert a Symbol value to a string');
         }
         if (segment !== undefined && segment !== null) path += `${segment}`;
      }
   }
   if (options.doThrow) {
      throw new Error(`${issue.message}${path ? ` at "${path}"` : ''}`);
   } else {
      logger?.tWarn(
         tag(options.vendor),
         `${issue.message}${path ? ` at "${path}"` : ''}`,
      );
      errors.push(issue);
   }
}

function isStandardSchema<T extends StandardSchemaV1>(
   schema: object,
): schema is T {
   return '~standard' in schema;
}

/** @throws {Error} If the number violates a rule enabled in `throwOn`. */
function checkLegacyNumber(
   value: number,
   declaration: Extract<ISchemaDeclaration, { type: 'number' }>,
   field: string,
   throwOn: Partial<ISchemaCheckOptions['throwOn']>,
   errors: StandardSchemaV1.Issue[],
): void {
   let category: ThrowCategory;
   let reason: string;
   if (Number.isNaN(value)) {
      category = 'nullish';
      reason = 'is NaN';
   } else if (declaration.int && value % 1 !== 0) {
      category = 'notInt';
      reason = 'cannot be float';
   } else if (declaration.unsigned && value < 0) {
      category = 'notUnsigned';
      reason = 'cannot be negative';
   } else {
      return;
   }

   handleError(
      { message: `${field} ${reason}!` },
      { vendor: 'bsmap', doThrow: throwOn[category] },
      errors,
   );
}

/**
 * Validate data against a declaration or Standard Schema.
 *
 * Standard Schema validation must return synchronously.
 *
 * @example schemaCheck(data, schema, 'difficulty', '3.0.0', { missing: true });
 *
 * @throws {TypeError} If the validator returns a promise or an issue path starts with a symbol.
 * @throws {Error} If an issue matches an enabled `throwOn` category. An unclassified Standard
 * Schema issue also throws when any issue category is enabled.
 */
export function schemaCheck<
   Schema extends { [key: string]: ISchemaDeclaration } | StandardSchemaV1,
>(
   data: unknown,
   schema: Schema,
   label: string,
   version: Version | undefined = undefined,
   throwOn: Partial<ISchemaCheckOptions['throwOn']> = {},
   _errors: StandardSchemaV1.Issue[] = [],
): StandardSchemaV1.Issue[] {
   const logger = getLogger();

   if (isStandardSchema(schema)) {
      const standard = schema['~standard'];
      const result = standard.validate(data);
      if ('then' in result && typeof result.then === 'function') {
         // The validator can still reject after this synchronous call throws.
         void Promise.resolve(result).catch(() => undefined);
         throw new TypeError('schemaCheck requires a synchronous validator');
      }
      const issues = 'issues' in result ? result.issues : undefined;
      if (!issues?.length) return [];

      // Unknown issue shapes throw if any issue category is enabled.
      const anyThrow = Boolean(
         throwOn.unused || throwOn.missing || throwOn.nullish || throwOn.wrongType ||
            throwOn.notInt || throwOn.notUnsigned,
      );
      const reported: StandardSchemaV1.Issue[] = [];
      const reportLimit = Math.min(issues.length, 100);
      const scanLimit = anyThrow ? issues.length : reportLimit;
      for (let i = 0; i < scanLimit; i++) {
         if (!(i in issues)) continue;
         const issue = issues[i];
         const category = anyThrow ? classifyIssue(issue) : undefined;
         const doThrow = category ? Boolean(throwOn[category]) : anyThrow;
         if (i < reportLimit) reported.push(issue);
         else if (!doThrow) continue;
         handleError(issue, { vendor: standard.vendor, doThrow }, _errors);
      }
      if (issues.length > reported.length) {
         logger?.tWarn(tag(standard.vendor), 'Max issue buffer has been reached.');
      }
      return reported;
   }

   if (Array.isArray(data)) {
      for (let i = 0; i < data.length; i++) {
         schemaCheck(data[i], schema, `${label}[${i}]`, version, throwOn, _errors);
      }
      return _errors;
   }

   // check for existing and/or unknown key
   const checkKeys = Object.keys(schema);
   if (!checkKeys.length) return _errors;

   if (!isRecord(data)) {
      return _errors;
   }

   for (const key in data) {
      if (!(key in schema)) {
         handleError(
            { message: `Unused key ${key} found in ${label}` },
            {
               vendor: 'bsmap',
               doThrow: throwOn.unused,
            },
            _errors,
         );
      }
   }

   for (let i = 0; i < checkKeys.length; i++) {
      const key = checkKeys[i];
      const ch = schema[key];
      const d = data[key];

      if (d === undefined) {
         if (!throwOn.ignoreOptional && schema[key].optional) {
            continue;
         }
         if (ch.version && version) {
            if (compareVersion(version, ch.version) === -1) {
               continue;
            }
         }
         handleError(
            { message: `Missing ${key} in object ${label}!` },
            {
               vendor: 'bsmap',
               doThrow: throwOn.missing,
            },
            _errors,
         );
         continue;
      }

      if (d === null) {
         handleError(
            { message: `${key} contain null value in object ${label}!` },
            {
               vendor: 'bsmap',
               doThrow: throwOn.nullish,
            },
            _errors,
         );
         continue;
      }

      if (ch.type === 'array') {
         if (!Array.isArray(d)) {
            handleError(
               { message: `${key} is not an array in object ${label}!` },
               {
                  vendor: 'bsmap',
                  doThrow: throwOn.wrongType,
               },
               _errors,
            );
         }
         schemaCheck(d, ch.check, `${label}.${key}`, version, throwOn, _errors);
         continue;
      }

      if (ch.type === 'object') {
         if (!Array.isArray(d) && !(typeof d === 'object')) {
            handleError(
               { message: `${key} is not an object in object ${label}!` },
               {
                  vendor: 'bsmap',
                  doThrow: throwOn.wrongType,
               },
               _errors,
            );
         } else {
            schemaCheck(d, ch.check, `${label}.${key}`, version, throwOn, _errors);
         }
         continue;
      }

      if (ch.array) {
         const isArray = Array.isArray(d);
         let wrongType = !isArray;
         if (isArray) {
            for (let j = 0, length = d.length; j < length; j++) {
               if (j in d && typeof d[j] !== ch.type) {
                  wrongType = true;
                  break;
               }
            }
         }
         if (wrongType) {
            handleError(
               { message: `${key} is not ${ch.type} in object ${label}!` },
               {
                  vendor: 'bsmap',
                  doThrow: throwOn.wrongType,
               },
               _errors,
            );
         }
         if (ch.type === 'number' && isArray) {
            for (let j = 0; j < d.length; j++) {
               const value: unknown = d[j];
               if (typeof value === 'number') {
                  checkLegacyNumber(value, ch, `${label}.${key}[${j}]`, throwOn, _errors);
               }
            }
         }
         continue;
      }

      const actualType = typeof d;
      if (actualType !== ch.type) {
         handleError(
            { message: `${key} is not ${ch.type} in object ${label}!` },
            {
               vendor: 'bsmap',
               doThrow: throwOn.wrongType,
            },
            _errors,
         );
         continue;
      }

      if (ch.type === 'number' && typeof d === 'number') {
         checkLegacyNumber(d, ch, `${label}.${key}`, throwOn, _errors);
      }
   }
   return _errors;
}
