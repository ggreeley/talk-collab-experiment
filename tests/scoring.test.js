const assert = require("assert");
const S = require("../experiment/scoring.js");
const W = require("../words.js");
const cat = [].concat(...Object.values(W.cat.groups));
const drm = [].concat(...Object.values(W.drm.groups));
assert.strictEqual(cat.length, 30); assert.strictEqual(drm.length, 30);
assert.strictEqual(new Set(cat).size, 30); assert.strictEqual(new Set(drm).size, 30);
const c = (r) => S.classify(r, cat, []).word;
assert.strictEqual(c("Robin "), "robin");
assert.strictEqual(c("robins"), "robin");
assert.strictEqual(c("cherries"), "cherry");
assert.strictEqual(c("sweter"), "sweater");      // typo, 5+ letters
assert.strictEqual(c("sw"), null);
assert.strictEqual(c("peach"), null);            // typical non-list word
assert.strictEqual(c("sawn"), null);             // short target: exact only
assert.strictEqual(c("drun"), null);
assert.strictEqual(c("piano!"), "piano");
// DRM
const d = (r) => S.classify(r, drm, W.drm.lures);
assert.strictEqual(d("sleep").kind, "lure");
assert.strictEqual(d("awake").kind, "target");   // exact beats lure fuzz
assert.strictEqual(d("wake").word, "wake");
assert.strictEqual(d("mad").kind, "target"); assert.strictEqual(d("bad").kind, "other");
// scorer
const s = new S.Scorer(cat, []);
assert.strictEqual(s.submit("robin"), "correct");
assert.strictEqual(s.submit("robins"), "repeat");
s.partnerSays("duck");
assert.strictEqual(s.submit("duck"), "partner_repeat");
assert.strictEqual(s.submit("peach"), "intrusion");
assert.strictEqual(s.submit("peach"), "repeat");
assert.ok(!s.partnerPool().includes("robin") && !s.partnerPool().includes("duck"));
assert.strictEqual(s.log.correct.length, 1);
const s2 = new S.Scorer(drm, W.drm.lures);
assert.strictEqual(s2.submit("sleep"), "lure"); assert.strictEqual(s2.submit("sleep"), "repeat");
assert.strictEqual(s2.log.correct.length, 0);
assert.ok(S.isSingleWord("robin") && !S.isSingleWord("robin duck") && !S.isSingleWord("a,b"));
assert.ok(S.isSingleWord("peach?") && S.isSingleWord("peach ?") && S.isSingleWord("robin!") && !S.isSingleWord("?") && !S.isSingleWord("robin? duck"));
assert.ok(S.hasQuestion("peach?") && S.hasQuestion("duck ?") && !S.hasQuestion("duck"));
assert.strictEqual(S.classify("robin?", cat, []).word, "robin");
assert.strictEqual(S.classify("peach?", cat, []).kind, "other");
for (const k of ["cat", "drm"]) { const all = [].concat(...Object.values(W[k].groups)); W[k].suggestions.forEach(w => assert.ok(!all.includes(w) && !W[k].lures.includes(w), w)); }
const s3 = new S.Scorer(cat, []);
assert.strictEqual(s3.submit("Yes!"), "chat"); assert.strictEqual(s3.submit("no"), "chat");
assert.strictEqual(s3.log.intrusions.length + s3.log.repeats.length + s3.log.correct.length, 0);
console.log("scoring tests passed");
