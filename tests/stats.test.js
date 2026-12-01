const assert = require("assert");
const S = require("../summary/stats.js");
const near = (x, y, tol) => assert.ok(Math.abs(x - y) < tol, x + " vs " + y);
// scipy: ttest_ind([1,2,3,4,5],[2,4,6,8,10], equal_var=False) -> t=-1.8974 (a-b), df=5.882, p=0.1075
const r = S.compare([1,2,3,4,5],[2,4,6,8,10]);
near(r.t, 1.8974, 1e-3); near(r.df, 5.882, 1e-2); near(r.p, 0.1075, 2e-3); near(r.diff, 3, 1e-9);
near(S.tTwoTailedP(2.0, 10), 0.0734, 1e-3);   // known value
const d = S.describe([3,5,7,9]);
near(d.mean, 6, 1e-9); near(d.sd, 2.582, 1e-3); near(d.median, 6, 1e-9);
assert.strictEqual(S.compare([1],[2,3]), null);
console.log("stats tests passed");
