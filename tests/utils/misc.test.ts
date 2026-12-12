import * as misc from '../../src/utils/misc/mod.ts';
import * as math from '../../src/utils/math/mod.ts';
import { assert, assertEquals } from '../deps.ts';

Deno.test('Range helper', () => {
   assertEquals(misc.range(0), []);
   assertEquals(misc.range(1), [0]);
   assertEquals(misc.range(0, true), [0]);
   assertEquals(misc.range(10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
   assertEquals(misc.range(-10), [0, -1, -2, -3, -4, -5, -6, -7, -8, -9]);
   assertEquals(misc.range(0, 10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
   assertEquals(misc.range(0, 10, true), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
   assertEquals(misc.range(0, -10), [0, -1, -2, -3, -4, -5, -6, -7, -8, -9]);
   assertEquals(
      misc.range(0, -10, true),
      [0, -1, -2, -3, -4, -5, -6, -7, -8, -9, -10],
   );
   assertEquals(
      misc.range(-10, 10),
      [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
   );
   assertEquals(misc.range(10, 0), [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
   assertEquals(misc.range(-10, 0), [-10, -9, -8, -7, -6, -5, -4, -3, -2, -1]);
   assertEquals(misc.range(0, 10, 2), [0, 2, 4, 6, 8]);
   assertEquals(misc.range(0, 10, -2), [0, -2, -4, -6, -8]);
   assertEquals(misc.range(-1, -1), []);
   assertEquals(misc.range(-1, 1, 2), [-1]);
   assertEquals(misc.range(-1, 2, 2), [-1, 1]);
   assertEquals(misc.range(-1, 1, 2, true), [-1, 1]);
});

Deno.test('Shuffle', () => {
   const rand = math.pRandomFn('shuffle');
   const ary = [1, 2, 3, 4, 5];

   misc.shuffle(ary, rand);
   assertEquals(ary, [3, 1, 2, 4, 5]);

   misc.shuffle(ary, rand);
   assertEquals(ary, [2, 4, 5, 1, 3]);
});

Deno.test('Interleave', () => {
   assertEquals(misc.interleave([1, 2, 3], [4, 5, 6]), [1, 4, 2, 5, 3, 6]);
});

Deno.test('Pick Random', () => {
   const rand = math.pRandomFn('pickRandom');
   const ary = [1, 2, 3, 4, 5];

   assertEquals(misc.pickRandom(ary, rand), 4);
   assertEquals(misc.pickRandom(ary, rand), 5);
   assertEquals(misc.pickRandom(ary, rand), 3);
});

Deno.test('Copy helpers preserve values and respect nested ownership', () => {
   for (
      const [copy, shared] of [
         [misc.shallowCopy, true],
         [misc.deepCopy, false],
         [misc.jsonCopy, false],
      ] as const
   ) {
      for (const input of ['', 0, false, null]) {
         assertEquals(copy(input), input, copy.name);
      }
      if (copy !== misc.jsonCopy) {
         const fn = () => {};
         assertEquals(copy(fn), fn, copy.name);
         assertEquals(copy(undefined), undefined, copy.name);
      }

      for (const input of [[], {}, [{}, 0], [0, 'lol'], [{ yes: '' }]]) {
         const result = copy(input);
         assertEquals(result, input, copy.name);
         assert(result !== input, copy.name);
      }

      const input = {
         string: 'abc',
         number: 123.05,
         boolean: true,
         array: ['hi'],
         object: { nested: 'hi' },
      };
      const result = copy(input);
      assertEquals(result, input, copy.name);
      assert(result !== input, copy.name);
      assertEquals(result.array === input.array, shared, copy.name);
      assertEquals(result.object === input.object, shared, copy.name);
   }
});

Deno.test('Is Hexadecimal', () => {
   // acceptable
   assert(misc.isHex('ff9'));
   assert(misc.isHex('AbCd8'));
   assert(misc.isHex('1234'));

   // unacceptable
   assert(!misc.isHex('')); // empty is still considered invalid hex
   assert(!misc.isHex('#'));
   assert(!misc.isHex('#09aF'));
   assert(!misc.isHex('#beef'));
   assert(!misc.isHex('  feed'));
   assert(!misc.isHex('88  '));
   assert(!misc.isHex('abcdefg'));
   assert(!misc.isHex('Cyan is a furry'));
   assert(!misc.isHex('1234567890qwertyuio'));
});

Deno.test('Hexadecimal to Decimal', () => {
   assertEquals(misc.hexToDec('ff'), 255);
   assertEquals(misc.hexToDec('0'), 0);
   assertEquals(misc.hexToDec('a'), 10);
});

Deno.test('Decimal to Hexadecimal', () => {
   assertEquals(misc.decToHex(255), 'ff');
   assertEquals(misc.decToHex(0), '0');
   assertEquals(misc.decToHex(10), 'a');
});
