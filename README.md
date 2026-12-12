# Amer Karim · The Remainder and Factor Theorems

Dividing a polynomial by `(x − k)`: the remainder, the quotient from synthetic division, and whether `(x − k)` is a factor. In Arabic.

**Live:** https://amerkarim8.github.io/Amer-Karim-Remainder-and-Factor-Theorem/

## What it does

1. **The division.** Enter the four coefficients of a cubic and the value of `k`, and the page gives the remainder, the quotient and whether `(x − k)` is a factor.
2. **The theorem checked.** The remainder from synthetic division is compared with `p(k)` computed directly by Horner's method. If the two ever disagreed the library would refuse rather than print, so the page cannot show a remainder that is not the value.
3. **The full factorisation.** When `(x − k)` is a factor and the quotient is a quadratic with real roots, the page writes the whole factorisation out.
4. **A table of values.** The same polynomial at `k` from −2 to 4, so the zeros can be seen.

With `x³ − 6x² + 11x − 6` the roots come out at 1, 2 and 3, and at `k = 4` the remainder is 6.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
RemainderTheorem.evaluate([1, -6, 11, -6], 4)              // 6
RemainderTheorem.divideByLinear([1, -6, 11, -6], 1)        // quotient [1, -5, 6], remainder 0
RemainderTheorem.theorem([1, -6, 11, -6], 2)               // remainder 0, isFactor true
RemainderTheorem.format([1, -6, 11, -6])                   // 'x³ − 6x² + 11x − 6'
```

Every refusal throws with an Arabic message the page shows as it is: no coefficients, a zero leading coefficient, a non-numeric coefficient or value, and the internal check failing.

## Tests

```bash
npm test
```

Ten tests with the built-in `node:test` runner: Horner evaluation, the three roots each leaving no remainder, `k = 4` leaving six, the quotient at each root, the remainder matching `p(k)` at five values including a fractional one, a quadratic dividing the same way, the polynomial written out with its signs, five refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without doing its own synthetic division.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
