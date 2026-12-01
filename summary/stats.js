// Descriptives + Welch t-test. Pure functions; no DOM.
(function (root) {
  function mean(a) { return a.reduce(function (s, x) { return s + x; }, 0) / a.length; }
  function variance(a) { var m = mean(a); return a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / (a.length - 1); }
  function sd(a) { return a.length > 1 ? Math.sqrt(variance(a)) : NaN; }
  function median(a) { var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length; if (!n) return NaN; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; }
  function describe(a) {
    if (!a.length) return { n: 0, mean: NaN, sd: NaN, se: NaN, median: NaN, min: NaN, max: NaN };
    var s = sd(a);
    return { n: a.length, mean: mean(a), sd: s, se: s / Math.sqrt(a.length), median: median(a), min: Math.min.apply(null, a), max: Math.max.apply(null, a) };
  }
  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betacf(a, b, x) {
    var MAXIT = 200, EPS = 3e-12, FPMIN = 1e-300, m, m2, aa, del, h, qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; h = d;
    for (m = 1; m <= MAXIT; m++) {
      m2 = 2 * m; aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; del = d * c; h *= del;
      if (Math.abs(del - 1) < EPS) break;
    }
    return h;
  }
  function ibeta(x, a, b) { // regularized incomplete beta
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
  }
  function tTwoTailedP(t, df) { return ibeta(df / (df + t * t), df / 2, 0.5); }
  // Welch t-test for (b - a) plus Cohen's d (pooled SD)
  function compare(a, b) {
    if (a.length < 2 || b.length < 2) return null;
    var ma = mean(a), mb = mean(b), va = variance(a), vb = variance(b), na = a.length, nb = b.length;
    var se2 = va / na + vb / nb, t = (mb - ma) / Math.sqrt(se2);
    var df = se2 * se2 / ((va / na) * (va / na) / (na - 1) + (vb / nb) * (vb / nb) / (nb - 1));
    var sp = Math.sqrt(((na - 1) * va + (nb - 1) * vb) / (na + nb - 2));
    var tt = se2 === 0 ? NaN : t;
    return { diff: mb - ma, t: tt, df: df, p: isNaN(tt) ? NaN : tTwoTailedP(tt, df), d: sp === 0 ? NaN : (mb - ma) / sp };
  }
  var api = { mean: mean, sd: sd, median: median, describe: describe, compare: compare, tTwoTailedP: tTwoTailedP };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Stats = api;
})(typeof window !== "undefined" ? window : this);
