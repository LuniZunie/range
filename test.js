const { test } = require("node:test");
const assert = require("node:assert/strict");
const range = require("./index.js");

test("CommonJS and ESM exports", async () => {
    const mod = await import("./index.mjs");
    assert.strictEqual(range.default, range);
    assert.strictEqual(mod.default, range);
});

const close = (function (a, b) {
    if (a.length !== b.length) return false;
    for (let i = 0, n = a.length; i < n; i++)
        if (Math.abs(a[i] - b[i]) > 1e-12) return false;

    return true;
});

const values = [
    [ "ascending", [ 1, 5 ], [ 1, 2, 3, 4, 5 ] ],
    [ "descending default step", [ 5, 1 ], [ 5, 4, 3, 2, 1 ] ],
    [ "default step on equal ends", [ 3, 3 ], [ 3 ] ],
    [ "step hits end", [ 0, 10, 5 ], [ 0, 5, 10 ] ],
    [ "step misses end", [ 0, 10, 3 ], [ 0, 3, 6, 9 ] ],
    [ "negative step", [ 10, 0, -5 ], [ 10, 5, 0 ] ],
    [ "negative float step", [ 1, 0, -0.25 ], [ 1, 0.75, 0.5, 0.25, 0 ] ],
    [ "wrong direction positive", [ 10, 0, 1 ], [ ] ],
    [ "wrong direction negative", [ 0, 10, -1 ], [ ] ],
    [ "bounds 0b11", [ 1, 5, 1, 0b11 ], [ 1, 2, 3, 4, 5 ] ],
    [ "bounds 0b10", [ 1, 5, 1, 0b10 ], [ 1, 2, 3, 4 ] ],
    [ "bounds 0b01", [ 1, 5, 1, 0b01 ], [ 2, 3, 4, 5 ] ],
    [ "bounds 0b00", [ 1, 5, 1, 0b00 ], [ 2, 3, 4 ] ],
    [ "bounds 0b00 step misses end", [ 0, 10, 3, 0b00 ], [ 3, 6, 9 ] ],
    [ "bounds 0b10 step misses end", [ 0, 10, 3, 0b10 ], [ 0, 3, 6, 9 ] ],
    [ "bounds 0b00 single gap", [ 0, 10, 5, 0b00 ], [ 5 ] ],
    [ "bounds 0b00 equal ends", [ 3, 3, 1, 0b00 ], [ ] ],
    [ "bounds 0b00 adjacent", [ 0, 1, 1, 0b00 ], [ ] ],
    [ "descending bounds 0b01", [ 5, 1, -1, 0b01 ], [ 4, 3, 2, 1 ] ],
    [ "fn doubling", [ 1, 100, x => x ], [ 1, 2, 4, 8, 16, 32, 64 ] ],
    [ "fn hits end", [ 0, 10, (x, i) => i + 1 ], [ 0, 1, 3, 6, 10 ] ],
    [ "fn misses end", [ 0, 10, () => 3 ], [ 0, 3, 6, 9 ] ],
    [ "fn descending", [ 10, 0, (x, i) => -(i + 1) ], [ 10, 9, 7, 4, 0 ] ],
    [ "fn bounds 0b00", [ 0, 10, (x, i) => i + 1, 0b00 ], [ 1, 3, 6 ] ],
    [ "fn bounds 0b01", [ 0, 10, (x, i) => i + 1, 0b01 ], [ 1, 3, 6, 10 ] ],
    [ "fn bounds 0b10", [ 0, 10, (x, i) => i + 1, 0b10 ], [ 0, 1, 3, 6 ] ],
    [ "fn equal ends", [ 5, 5, () => 1 ], [ 5 ] ],
    [ "fn equal ends bounds 0b00", [ 5, 5, () => 1, 0b00 ], [ ] ]
];

for (const [ name, args, want ] of values)
    test(name, () => assert.deepEqual(range(...args), want));

test("float step lands exactly on end", () => {
    const ret = range(0, 1, 0.1);
    assert.equal(ret.length, 11);
    assert.equal(ret[10], 1);
    assert.ok(close(ret, Array.from({ length: 11 }, (_, i) => i / 10)));
});

test("float rounding does not drop the last element", () => {
    const ret = range(0, 0.3, 0.1);
    assert.equal(ret.length, 4);
    assert.equal(ret[3], 0.3);
});

test("float step excluding end", () => {
    const ret = range(0, 1, 0.1, 0b10);
    assert.equal(ret.length, 10);
    assert.ok(ret[9] < 1);
});

test("large float values keep length", () => {
    assert.equal(range(0, 1e6, 0.5).length, 2_000_001);
});

test("fn receives value and index", () => {
    const calls = [ ];
    const ret = range(0, 3, (x, i) => (calls.push([ x, i ]), 1));
    assert.deepEqual(ret, [ 0, 1, 2, 3 ]);
    assert.deepEqual(calls, [ [ 0, 0 ], [ 1, 1 ], [ 2, 2 ] ]);
});

test("fn float steps land exactly on end", () => {
    const ret = range(0, 0.3, () => 0.1);
    assert.equal(ret.length, 4);
    assert.equal(ret[3], 0.3);
});

const throwing = [
    [ "NaN start", [ NaN, 1 ], TypeError ],
    [ "Infinity end", [ 0, Infinity ], TypeError ],
    [ "string start", [ "1", 5 ], TypeError ],
    [ "null step", [ 0, 5, null ], TypeError ],
    [ "NaN step", [ 0, 5, NaN ], TypeError ],
    [ "Infinity step", [ 0, 5, Infinity ], TypeError ],
    [ "string step", [ 0, 5, "1" ], TypeError ],
    [ "float bounds", [ 0, 5, 1, 1.5 ], TypeError ],
    [ "string bounds", [ 0, 5, 1, "3" ], TypeError ],
    [ "zero step", [ 0, 5, 0 ], RangeError ],
    [ "huge range", [ 0, 1e12, 1 ], RangeError ],
    [ "tiny step", [ 0, 1, 1e-300 ], RangeError ],
    [ "fn zero", [ 0, 5, () => 0 ], TypeError ],
    [ "fn NaN", [ 0, 5, () => NaN ], TypeError ],
    [ "fn string", [ 0, 5, () => "1" ], TypeError ],
    [ "fn Infinity", [ 0, 5, () => Infinity ], TypeError ],
    [ "fn wrong direction", [ 0, 10, () => -1 ], RangeError ],
    [ "fn stalled", [ 1e16, 2e16, () => 1 ], RangeError ]
];

for (const [ name, args, err ] of throwing)
    test(`throws ${name}`, () => assert.throws(() => range(...args), err));