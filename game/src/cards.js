// Card catalogue for Lanternfall: three elemental suits in a wheel of
// advantage, plus rare star cards that stand outside the wheel.
// Ember scorches Gale, Gale scatters Tide, Tide quenches Ember.

export const SUITS = {
  ember: {
    id: "ember", label: "Ember", beats: "gale",
    deep: "#8f2d16", mid: "#e2602e", bright: "#ffb347", pale: "#ffe3b3",
    ink: "#5c1a0c",
  },
  tide: {
    id: "tide", label: "Tide", beats: "ember",
    deep: "#0d4d6b", mid: "#1b8fb8", bright: "#6fe3e0", pale: "#d2f6f2",
    ink: "#07303f",
  },
  gale: {
    id: "gale", label: "Gale", beats: "tide",
    deep: "#1d5c33", mid: "#3da35d", bright: "#b8e986", pale: "#eef7cf",
    ink: "#123d20",
  },
  star: {
    id: "star", label: "Star", beats: null,
    deep: "#6b4d0d", mid: "#d9a521", bright: "#ffe98a", pale: "#fff6d8",
    ink: "#4d3606",
  },
};

// kind: "spirit" stays on the table and fights; "spell" resolves at once.
// motif picks the procedural portrait painted on the card face.
export const CARD_POOL = [
  // ---- Ember: fast, fragile, hits hard -------------------------------
  { id: "cinder-cub", name: "Cinder Cub", suit: "ember", kind: "spirit", cost: 1, atk: 2, hp: 1,
    motif: "fox", text: "Rush", rush: true, flavour: "It chases its own sparks." },
  { id: "flame-dancer", name: "Flame Dancer", suit: "ember", kind: "spirit", cost: 2, atk: 3, hp: 2,
    motif: "dancer", text: "", flavour: "Every step leaves a lantern lit." },
  { id: "magma-golem", name: "Magma Golem", suit: "ember", kind: "spirit", cost: 4, atk: 4, hp: 6,
    motif: "golem", text: "Guard", guard: true, flavour: "A mountain that decided to walk." },
  { id: "phoenix-herald", name: "Phoenix Herald", suit: "ember", kind: "spirit", cost: 5, atk: 6, hp: 4,
    motif: "phoenix", text: "Arrival: 2 to the foe", arrival: "burn2",
    flavour: "Dawn, arriving early and loudly." },
  { id: "meteor-bloom", name: "Meteor Bloom", suit: "ember", kind: "spell", cost: 4,
    motif: "meteor", text: "2 to every enemy spirit", spell: "meteor",
    flavour: "The sky gardens itself." },
  { id: "kindle", name: "Kindle", suit: "ember", kind: "spell", cost: 1,
    motif: "lantern", text: "Draw 2 cards", spell: "draw2", flavour: "A small light, a longer road." },

  // ---- Tide: sturdy, patient, restorative ----------------------------
  { id: "mist-sprite", name: "Mist Sprite", suit: "tide", kind: "spirit", cost: 1, atk: 1, hp: 3,
    motif: "sprite", text: "", flavour: "Mostly weather, partly mischief." },
  { id: "tide-serpent", name: "Tide Serpent", suit: "tide", kind: "spirit", cost: 3, atk: 3, hp: 4,
    motif: "serpent", text: "", flavour: "It swims through cloud as happily as sea." },
  { id: "coral-guardian", name: "Coral Guardian", suit: "tide", kind: "spirit", cost: 3, atk: 2, hp: 6,
    motif: "turtle", text: "Guard", guard: true, flavour: "A reef with somewhere to be." },
  { id: "leviathan-pup", name: "Leviathan Pup", suit: "tide", kind: "spirit", cost: 6, atk: 7, hp: 7,
    motif: "whale", text: "", flavour: "Still teething. Mind the islands." },
  { id: "healing-rain", name: "Healing Rain", suit: "tide", kind: "spell", cost: 2,
    motif: "rain", text: "Restore 6 life, draw 1", spell: "rain",
    flavour: "Warm rain, smelling of plum blossom." },
  { id: "frostbind", name: "Frostbind", suit: "tide", kind: "spell", cost: 2,
    motif: "frost", text: "Freeze the strongest foe", spell: "frost",
    flavour: "Hold still. The ice insists." },

  // ---- Gale: swift wings and growing things --------------------------
  { id: "breeze-sparrow", name: "Breeze Sparrow", suit: "gale", kind: "spirit", cost: 1, atk: 2, hp: 2,
    motif: "sparrow", text: "", flavour: "Faster than the gossip it carries." },
  { id: "wind-archer", name: "Wind Archer", suit: "gale", kind: "spirit", cost: 3, atk: 4, hp: 3,
    motif: "archer", text: "", flavour: "She aims where the wind will be." },
  { id: "storm-roc", name: "Storm Roc", suit: "gale", kind: "spirit", cost: 5, atk: 5, hp: 5,
    motif: "roc", text: "Rush", rush: true, flavour: "Thunder is just its wingbeat, arriving late." },
  { id: "ancient-treant", name: "Ancient Treant", suit: "gale", kind: "spirit", cost: 5, atk: 4, hp: 8,
    motif: "treant", text: "Guard", guard: true, flavour: "It remembers when the islands were one." },
  { id: "second-wind", name: "Second Wind", suit: "gale", kind: "spell", cost: 2,
    motif: "gust", text: "Your spirits gain +1/+1", spell: "wind",
    flavour: "Breathe in. The whole sky helps." },
  { id: "gust", name: "Gust", suit: "gale", kind: "spell", cost: 1,
    motif: "gust", text: "1 damage to the foe, draw 1", spell: "gust",
    flavour: "A rude little weather event." },

  // ---- Star: rare lanterns above the wheel ---------------------------
  { id: "lantern-keeper", name: "Lantern Keeper", suit: "star", kind: "spirit", cost: 4, atk: 4, hp: 5,
    motif: "keeper", text: "Arrival: draw 1", arrival: "draw1",
    flavour: "She tends the lights the ships steer by." },
  { id: "comet-fox", name: "Comet Fox", suit: "star", kind: "spirit", cost: 6, atk: 8, hp: 5,
    motif: "comet", text: "Rush", rush: true, flavour: "Nine tails, all of them trailing fire." },
];

const byId = new Map(CARD_POOL.map((c) => [c.id, c]));
export function cardDef(id) { return byId.get(id); }

// Two copies of a dozen favourites make the keeper's travelling deck.
const PLAYER_RECIPE = [
  "cinder-cub", "flame-dancer", "magma-golem", "phoenix-herald", "kindle",
  "mist-sprite", "tide-serpent", "coral-guardian", "healing-rain", "frostbind",
  "breeze-sparrow", "wind-archer", "storm-roc", "second-wind",
  "lantern-keeper",
];

export function buildPlayerDeck() {
  const deck = [];
  for (const id of PLAYER_RECIPE) deck.push(id, id);
  deck.push("meteor-bloom", "ancient-treant", "leviathan-pup", "gust");
  return deck; // 34 cards, plenty for a long duel
}

// The three duellists who guard the sky road, gentle to fearsome.
export const OPPONENTS = [
  {
    name: "Pip", title: "the Cloud Shepherd", hp: 20, portrait: "pip",
    greeting: "Mind the flock, keeper — they bite when startled!",
    deck: [
      "breeze-sparrow", "breeze-sparrow", "mist-sprite", "mist-sprite",
      "cinder-cub", "flame-dancer", "tide-serpent", "wind-archer",
      "coral-guardian", "gust", "kindle", "breeze-sparrow",
      "mist-sprite", "flame-dancer", "tide-serpent", "second-wind",
      "wind-archer", "coral-guardian", "healing-rain", "storm-roc",
      "magma-golem", "gust", "kindle", "ancient-treant",
    ],
    wits: 0.35, // chance the shepherd spots the clever line
  },
  {
    name: "Marisol", title: "the Tide Corsair", hp: 28, portrait: "marisol",
    greeting: "Your lanterns look heavy. Let me lighten your load.",
    deck: [
      "mist-sprite", "cinder-cub", "flame-dancer", "flame-dancer",
      "tide-serpent", "tide-serpent", "coral-guardian", "wind-archer",
      "frostbind", "healing-rain", "magma-golem", "phoenix-herald",
      "breeze-sparrow", "kindle", "gust", "second-wind",
      "storm-roc", "leviathan-pup", "coral-guardian", "meteor-bloom",
      "wind-archer", "tide-serpent", "lantern-keeper", "frostbind",
    ],
    wits: 0.7,
  },
  {
    name: "The Gilded Warden", title: "keeper of the last gate", hp: 28, portrait: "warden",
    greeting: "No lantern passes the gate unlit — or untested.",
    deck: [
      "cinder-cub", "cinder-cub", "flame-dancer", "breeze-sparrow",
      "wind-archer", "tide-serpent", "coral-guardian", "magma-golem",
      "phoenix-herald", "storm-roc", "ancient-treant", "leviathan-pup",
      "comet-fox", "lantern-keeper", "meteor-bloom", "frostbind",
      "second-wind", "healing-rain", "kindle", "gust",
      "flame-dancer", "wind-archer", "wind-archer", "coral-guardian",
    ],
    wits: 0.92,
  },
];

export const PLAYER = { name: "You", title: "the Lantern Keeper", hp: 26, portrait: "you" };
export const HAND_LIMIT = 6;
export const BOARD_LIMIT = 4;
export const MANA_CAP = 8;
export const ADVANTAGE_BONUS = 2; // extra damage when your suit beats theirs
