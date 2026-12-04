const range = (function (start, end, step = start > end ? -1 : 1, bounds = 0b11) {
    if (!Number.isFinite(start)) throw new TypeError("start must be a finite number");
    if (!Number.isFinite(end)) throw new TypeError("end must be a finite number");
    if (!Number.isFinite(step)) throw new TypeError("step must be a finite number");
    if (!Number.isInteger(bounds)) throw new TypeError("bounds must be an integer");
    if (!step) throw new RangeError("step must not be 0");

    const q = (end - start) / step;
    if (q < 0) return [ ];

    const r = Math.round(q), exact = Math.abs(q - r) <= 8 * Number.EPSILON * Math.max(1, q);
    const n = exact ? r : Math.floor(q), a = bounds & 2 ? 0 : 1;
    const len = Math.max(0, n - a + 1 - (exact & !(bounds & 1)));
    if (len > 0xFFFF_FFFF) throw new RangeError("range is too large");

    const ret = new Array(len);
    for (let i = 0; i < len; i++)
        ret[i] = start + (a + i) * step;
    if (exact && len && bounds & 1) ret[len - 1] = end;
    return ret;
});

module.exports = range;
Object.defineProperties(range, {
    __esModule: { value: true },
    default: { value: range, enumerable: true }
});