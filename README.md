# @lunizunie/range

Number range generator for Node.js (CommonJS, no dependencies). Supports float and negative steps, per-end inclusion control, and step functions.

## Install

```sh
npm install @lunizunie/range
```

Requires Node.js 6.0 or newer

## Usage

```javascript
const range = require("@lunizunie/range");

range(1, 5);
range(5, 1);
range(0, 1, 0.1);
range(10, 0, -5);
range(1, 100, (x) => x);
```

## Signature

```javascript
range(start, end, step?, bounds?)
```

| Param    | Type                                   | Default                         |
|----------|----------------------------------------|---------------------------------|
| `start`  | finite number                          | required                        |
| `end`    | finite number                          | required                        |
| `step`   | non-zero finite number, or a function  | `1`, or `-1` when `start > end` |
| `bounds` | integer bitmask                        | `0b11`                          |

Returns a new array of numbers.

## Bounds

| Value  | Start    | End      |
|--------|----------|----------|
| `0b11` | included | included |
| `0b10` | included | excluded |
| `0b01` | excluded | included |
| `0b00` | excluded | excluded |

`end` is only ever emitted when a step lands on it. When the step overshoots, the last value is the final one before `end`, whatever the bounds.

```javascript
range(0, 10, 5);
range(0, 10, 5, 0b10);
range(0, 10, 5, 0b01);
range(0, 10, 5, 0b00);
range(0, 10, 3);
range(0, 10, 3, 0b00);
```

```
[ 0, 5, 10 ]
[ 0, 5 ]
[ 5, 10 ]
[ 5 ]
[ 0, 3, 6, 9 ]
[ 3, 6, 9 ]
```

## Step direction

With a numeric step, the sign must match the direction from `start` to `end`. A mismatch returns `[ ]`.

```javascript
range(10, 0, 1);
range(0, 10, -1);
range(10, 0, -5);
```

```
[ ]
[ ]
[ 10, 5, 0 ]
```

## Floats

The number of steps is computed once, with a tolerance of a few ulps, so classic float cases keep their last element. Values are `start + i * step` rather than repeated addition, so error does not accumulate. When `end` is hit and included, the last element is exactly `end`.

```javascript
range(0, 0.3, 0.1);
```

```
[ 0, 0.1, 0.2, 0.3 ]
```

## Step functions

`step` may be a function `(x, i) => delta`, where `x` is the current value and `i` is the 0-based step index. The returned delta is added to `x` to get the next value. Direction is taken from `start` and `end`.

```javascript
range(1, 100, (x) => x);
range(0, 10, (x, i) => i + 1);
range(10, 0, (x, i) => -(i + 1));
```

```
[ 1, 2, 4, 8, 16, 32, 64 ]
[ 0, 1, 3, 6, 10 ]
[ 10, 9, 7, 4, 0 ]
```

Iteration stops at the first value past `end`. That value is never emitted. If a value lands on `end`, it is emitted as exactly `end` when `bounds & 0b01`.

## Errors

| Error        | Cause                                                                       |
|--------------|-----------------------------------------------------------------------------|
| `TypeError`  | `start`, `end` or numeric `step` is not a finite number                     |
| `TypeError`  | `bounds` is not an integer                                                  |
| `TypeError`  | step function returns a non-finite or zero value                            |
| `RangeError` | numeric `step` is `0`                                                       |
| `RangeError` | result would exceed 4,294,967,295 elements                                  |
| `RangeError` | step function moves away from `end`                                         |
| `RangeError` | step function stalls (`x + delta === x`, e.g. delta below float precision)  |

## Tests

```
node --test test.js
```

Requires Node.js 18 or newer for `node:test`.

## License

MIT
