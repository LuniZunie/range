const { test } = require("node:test");
const assert = require("node:assert/strict");
const range = require("./index.js");

test("CommonJS and ESM exports", async () => {
    const mod = await import("./index.mjs");
    assert.strictEqual(range.default, range);
    assert.strictEqual(mod.default, range);
});

test("ascending, descending and mismatched steps", () => {
    assert.deepStrictEqual(range(1, 4), [ 1, 2, 3, 4 ]);
    assert.deepStrictEqual(range(4, 1), [ 4, 3, 2, 1 ]);
    assert.deepStrictEqual(range(0, 5, 2), [ 0, 2, 4 ]);
    assert.deepStrictEqual(range(0, 4, -1), [ ]);
    assert.deepStrictEqual(range(4, 0, 1), [ ]);
});

test("endpoint inclusion and equal endpoints", () => {
    assert.deepStrictEqual(range(0, 3, 1, 0b11), [ 0, 1, 2, 3 ]);
    assert.deepStrictEqual(range(0, 3, 1, 0b10), [ 0, 1, 2 ]);
    assert.deepStrictEqual(range(0, 3, 1, 0b01), [ 1, 2, 3 ]);
    assert.deepStrictEqual(range(0, 3, 1, 0b00), [ 1, 2 ]);
    assert.deepStrictEqual(range(2, 2), [ 2 ]);
    assert.deepStrictEqual(range(2, 2, 1, 0b10), [ ]);
    assert.deepStrictEqual(range(0, 3, 2, 0b10), [ 0, 2 ]);
});

test("floating-point endpoints", () => {
    const arr = range(0, 0.3, 0.1);
    assert.strictEqual(arr.length, 4);
    assert.strictEqual(arr[3], 0.3);
    assert.strictEqual(range(0, 0.3, 0.1, 0b10).length, 3);
});

test("rejects invalid arguments and oversized ranges", () => {
    assert.throws(() => range(NaN, 1), TypeError);
    assert.throws(() => range(0, Infinity), TypeError);
    assert.throws(() => range(0, 1, Infinity), TypeError);
    assert.throws(() => range(0, 1, 0), RangeError);
    assert.throws(() => range(0, 1, 1, 1.5), TypeError);
    assert.throws(() => range(0, 0x1_0000_0000), RangeError);
});
