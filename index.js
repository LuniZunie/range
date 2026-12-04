const range = (function (start, end, step = start > end ? -1 : 1, bounds = 0b11) {
    if (!Number.isFinite(start)) throw new TypeError("start must be a finite number");
    if (!Number.isFinite(end)) throw new TypeError("end must be a finite number");
    if (!Number.isInteger(bounds)) throw new TypeError("bounds must be an integer");

    if (typeof step === "function") {
        if (start === end) return (bounds & 3) === 3 ? [ start ] : [ ];

        const d = end > start ? 1 : -1, e = 8 * Number.EPSILON * Math.max(1, Math.abs(end)), ret = [ ];
        if (bounds & 2) ret.push(start);

        for (let x = start, i = 0; ; i++) {
            const s = step(x, i);
            if (!Number.isFinite(s) || !s) throw new TypeError("step function must return a finite non-zero number");
            if (s * d < 0) throw new RangeError("step function moved away from end");

            const y = x + s;
            if (y === x) throw new RangeError("step function stalled");
            if ((y - end) * d > e) break;
            if (Math.abs(y - end) <= e) {
                if (bounds & 1) ret.push(end);
                break;
            }
            if (ret.length === 0xFFFFFFFF) throw new RangeError("range is too large");
            ret.push(x = y);
        }

        return ret;
    }

    if (!Number.isFinite(step)) throw new TypeError("step must be a finite number or a function");
    if (!step) throw new RangeError("step must not be 0");

    const q = (end - start) / step;
    if (q < 0) return [ ];

    const r = Math.round(q), exact = Math.abs(q - r) <= 8 * Number.EPSILON * Math.max(1, q);
    const n = exact ? r : Math.floor(q), a = bounds & 2 ? 0 : 1;
    const len = Math.max(0, n - a + 1 - (exact & !(bounds & 1)));
    if (len > 0xFFFFFFFF) throw new RangeError("range is too large");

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