/*
 * The remainder and factor theorems: p(k) as the remainder of dividing by (x - k), and the quotient that comes with it.
 * Every number on the page comes from this file, and the tests run this file.
 * Amer Karim - MIT
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RemainderTheorem = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function fail(message) {
    throw new Error(message);
  }

  function coefficients(list) {
    if (!list || !list.length) fail('لازم تدخل معاملات كثيرة الحدود');
    var out = list.map(function (v) {
      var n = Number(v);
      if (!isFinite(n)) fail('كل المعاملات لازم تكون أرقام');
      return n;
    });
    if (Math.abs(out[0]) < 1e-12) fail('معامل أعلى أس مش ممكن يكون صفر');
    return out;
  }

  // p(x) by Horner's method.
  function evaluate(list, x) {
    var p = coefficients(list);
    var v = Number(x);
    if (!isFinite(v)) fail('القيمة لازم تكون رقم');
    var total = p[0];
    for (var i = 1; i < p.length; i += 1) {
      total = total * v + p[i];
    }
    return total;
  }

  // Synthetic division by (x - k): the quotient and the remainder.
  function divideByLinear(list, k) {
    var p = coefficients(list);
    var value = Number(k);
    if (!isFinite(value)) fail('القيمة k لازم تكون رقم');
    var quotient = [p[0]];
    for (var i = 1; i < p.length - 1; i += 1) {
      quotient.push(quotient[i - 1] * value + p[i]);
    }
    var remainder = quotient[quotient.length - 1] * value + p[p.length - 1];
    return { quotient: quotient, remainder: remainder, value: value, degree: p.length - 1 };
  }

  // The theorem itself: the remainder of (x - k) is p(k), and the factor test is remainder zero.
  function theorem(list, k) {
    var d = divideByLinear(list, k);
    var direct = evaluate(list, k);
    if (Math.abs(d.remainder - direct) > 1e-9) {
      fail('النتيجتان مش متطابقتين، راجع الحساب');
    }
    return {
      value: d.value,
      remainder: d.remainder,
      quotient: d.quotient,
      isFactor: Math.abs(d.remainder) < 1e-9,
      degree: d.degree
    };
  }

  // A readable polynomial from a coefficient list.
  function format(list) {
    var p = coefficients(list);
    var degree = p.length - 1;
    var parts = [];
    p.forEach(function (c, i) {
      if (Math.abs(c) < 1e-12) return;
      var power = degree - i;
      var sign = c < 0 ? '−' : (parts.length ? '+' : '');
      var size = Math.abs(c);
      var body;
      if (power === 0) body = String(size);
      else if (power === 1) body = (Math.abs(size - 1) < 1e-12 ? '' : size) + 'x';
      else body = (Math.abs(size - 1) < 1e-12 ? '' : size) + 'x' + superscript(power);
      parts.push((parts.length ? ' ' + sign + ' ' : sign) + body);
    });
    return parts.join('') || '0';
  }

  function superscript(n) {
    var digits = { 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶' };
    return digits[n] || ('^' + n);
  }

  return {
    coefficients: coefficients,
    evaluate: evaluate,
    divideByLinear: divideByLinear,
    theorem: theorem,
    format: format
  };
});
