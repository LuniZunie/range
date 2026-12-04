# @lunizunie/range

Generate numeric arrays with configurable steps and endpoint inclusion.

## Install

```sh
npm install @lunizunie/range
```

Requires Node.js 12.17 or newer.

## Usage

```js
const range = require("@lunizunie/range");

globalThis.console.log(range(1, 5));
globalThis.console.log(range(5, 1, -2));
globalThis.console.log(range(0, 4, 1, 0b10));
```

ES modules can use `import range from "@lunizunie/range";`.

## API

`range(start, end, step = start > end ? -1 : 1, bounds = 0b11)` returns an array of numbers.

- `start` and `end` must be finite numbers.
- `step` must be a nonzero finite number. A step pointing away from `end` returns an empty array.
- `bounds` must be an integer. Bit `0b10` includes `start`; bit `0b01` includes `end` when the step reaches it. The default includes both.

Floating-point steps use a tolerance when deciding whether the end is reached; if included, the final value is set to `end`. Ranges requiring more than 4,294,967,295 elements throw a `RangeError`.

## Tests

The built-in test runner requires Node.js 18 or newer.

```sh
npm test
```

## License

MIT
