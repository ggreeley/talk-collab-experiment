// Scoring for free recall. Pure functions; no DOM.
// Rules: lowercase/trim; exact match; plurals credited (-s, -es, -y -> -ies);
// one-letter typo credited only when both words are 5+ letters and the match is unambiguous.
// Critical lures (DRM) are scored separately and never count as correct.
(function (root) {
  function normalize(raw) {
    return String(raw).toLowerCase().trim().replace(/^[^a-z]+|[^a-z]+$/g, "");
  }
  // One word, optionally followed by punctuation such as "?" (stripped when scoring).
  function isSingleWord(raw) {
    return /^[A-Za-z]+\s*[.,!?;:]*$/.test(String(raw).trim());
  }
  function hasQuestion(raw) { return /\?\s*$/.test(String(raw)); }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j;
    var prev = [], cur = [];
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }
  function pluralOf(w) {
    var out = [w + "s", w + "es"];
    if (/[^aeiou]y$/.test(w)) out.push(w.slice(0, -1) + "ies");
    return out;
  }
  // Returns { norm, kind: 'target'|'lure'|'other', word }
  function classify(raw, targets, lures) {
    var norm = normalize(raw), i, k, cands;
    var tables = [["target", targets], ["lure", lures || []]];
    for (k = 0; k < tables.length; k++) {
      for (i = 0; i < tables[k][1].length; i++) {
        var w = tables[k][1][i];
        if (norm === w || pluralOf(w).indexOf(norm) !== -1) return { norm: norm, kind: tables[k][0], word: w };
      }
    }
    for (k = 0; k < tables.length; k++) {
      cands = [];
      for (i = 0; i < tables[k][1].length; i++) {
        var t = tables[k][1][i];
        if (Math.min(t.length, norm.length) >= 5 && lev(norm, t) === 1) cands.push(t);
      }
      if (cands.length === 1) return { norm: norm, kind: tables[k][0], word: cands[0] };
    }
    return { norm: norm, kind: "other", word: null };
  }
  // Conversational replies to the partner are chat, not recall attempts: never scored.
  var CHAT = ["yes", "yeah", "yep", "no", "nope", "ok", "okay", "sure", "thanks", "thank", "thx"];
  function isChatReply(raw) { return CHAT.indexOf(normalize(raw)) !== -1; }
  // Stateful scorer for one session.
  function Scorer(targets, lures) {
    this.targets = targets; this.lures = lures || [];
    this.credited = {};      // canonical target -> true (participant earned it)
    this.partnerSaid = {};   // canonical target -> true
    this.seenOther = {};
    this.log = { correct: [], repeats: [], partnerRepeats: [], lures: [], intrusions: [] };
  }
  Scorer.prototype.submit = function (raw) {
    if (isChatReply(raw)) return "chat";
    var c = classify(raw, this.targets, this.lures), L = this.log;
    if (c.kind === "target") {
      if (this.credited[c.word]) { L.repeats.push(c.norm); return "repeat"; }
      if (this.partnerSaid[c.word]) { L.partnerRepeats.push(c.norm); this.credited[c.word] = "partner"; return "partner_repeat"; }
      this.credited[c.word] = true; L.correct.push(c.word); return "correct";
    }
    if (c.kind === "lure") {
      if (this.seenOther["lure:" + c.word]) { L.repeats.push(c.norm); return "repeat"; }
      this.seenOther["lure:" + c.word] = true; L.lures.push(c.word); return "lure";
    }
    if (this.seenOther[c.norm]) { L.repeats.push(c.norm); return "repeat"; }
    this.seenOther[c.norm] = true; L.intrusions.push(c.norm); return "intrusion";
  };
  // Words the partner may still say: not credited to the participant, not already said by partner.
  Scorer.prototype.partnerPool = function () {
    var self = this;
    return this.targets.filter(function (w) { return !self.credited[w] && !self.partnerSaid[w]; });
  };
  Scorer.prototype.partnerSays = function (w) { this.partnerSaid[w] = true; };

  var api = { normalize: normalize, isSingleWord: isSingleWord, hasQuestion: hasQuestion, isChatReply: isChatReply, classify: classify, lev: lev, Scorer: Scorer };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Scoring = api;
})(typeof window !== "undefined" ? window : this);
