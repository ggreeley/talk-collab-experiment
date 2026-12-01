// Word sets for the collaborative-recall demo.
// Edit here only: the experiment page reads this file for scoring and for the simulated partner.
// Pick a set with ?set=cat (default) or ?set=drm in the experiment URL.
(function (root) {
  var WORD_SETS = {
    cat: {
      label: "Categorized list (5 categories x 6 words)",
      groups: {
        birds:       ["robin", "eagle", "parrot", "swan", "crow", "duck"],
        instruments: ["piano", "flute", "violin", "drum", "harp", "banjo"],
        tools:       ["hammer", "wrench", "saw", "drill", "shovel", "rake"],
        clothing:    ["jacket", "scarf", "sweater", "belt", "mitten", "apron"],
        fruits:      ["apple", "pear", "lemon", "grape", "cherry", "melon"]
      },
      lures: [],
      // Plausible non-list words the partner may float as "word?" (never on the list)
      suggestions: ["peach", "trumpet", "sparrow", "pants", "screwdriver", "plum"]
    },
    drm: {
      label: "DRM lists (5 lures x 6 associates; lures are NOT studied)",
      // VERIFY against Stadler et al. (1999) norms before the talk.
      groups: {
        sleep:    ["bed", "rest", "awake", "tired", "dream", "wake"],
        needle:   ["thread", "pin", "eye", "sewing", "sharp", "point"],
        chair:    ["table", "sit", "legs", "seat", "couch", "desk"],
        anger:    ["mad", "fear", "hate", "rage", "temper", "fury"],
        mountain: ["hill", "valley", "climb", "summit", "top", "peak"]
      },
      lures: ["sleep", "needle", "chair", "anger", "mountain"],
      // Unstudied associates (not on the list, not critical lures)
      suggestions: ["blanket", "slumber", "thimble", "sofa", "glacier", "hatred"]
    }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = WORD_SETS;
  else root.WORD_SETS = WORD_SETS;
})(typeof window !== "undefined" ? window : this);
