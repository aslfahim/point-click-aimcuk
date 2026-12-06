// The Inkwell Alibi — state.
// One clear job: the whole game state in one place, and the small verbs that
// change it. Nothing here draws or listens; render.js reads it, world.js
// mutates it through these helpers.

INK.newState = function (seed) {
  return {
    seed: seed || 1,
    // Phase: 'title' | 'play' | 'ending'. The ending is reached by confession.
    phase: 'title',
    // The clock puzzle: the hour hand the player has wound to.
    clockHour: INK.CLOCK_START_HOUR,
    clockWound: false,
    compartmentOpen: false,
    keyTaken: false,
    drawerOpen: false,
    stubTaken: false,
    letterRead: false,
    inkMatched: false,
    // What the suspect has been told. He remembers every one of these.
    memory: {
      alibiAsked: false,
      alibiAskedCount: 0,
      letterShown: false,
      letterShownCount: 0,
      inkAccused: false,
      windowSeen: false,
      contradiction: false,
      confessed: false,
    },
    // Inventory: the detective starts with the torn letter and a pocket watch.
    inventory: [
      { id: 'letter', name: 'Torn letter', icon: 'letter' },
      { id: 'watch', name: 'Pocket watch', icon: 'watch' },
    ],
    selected: null, // inventory id currently picked up, or null
    // Dialogue: null when closed; { speaker, text, options } while open.
    dialogue: null,
    // A one-line narration bar under the scene ("Nothing happens.").
    narration: '',
    narrationUntil: 0,
    // Hover feedback for the cursor and the hotspot label.
    hover: null,
    // Rain drops, seeded once per state so staged shots are deterministic.
    rain: [],
    // Ending summary lines, filled when the suspect confesses.
    endingLines: [],
  };
};

// Seed the rain once: 90 drops with fixed positions and speeds.
INK.seedRain = function (state) {
  const rand = INK.rng(state.seed * 7919 + 13);
  state.rain = [];
  for (let i = 0; i < 90; i++) {
    state.rain.push({
      x: rand() * INK.W,
      y: rand() * INK.H,
      len: 10 + rand() * 18,
      speed: 240 + rand() * 260,
      drift: -30 - rand() * 40,
    });
  }
};

INK.hasItem = function (state, id) {
  return state.inventory.some(function (it) { return it.id === id; });
};

INK.addItem = function (state, item) {
  if (!INK.hasItem(state, item.id)) state.inventory.push(item);
  return state;
};

INK.removeItem = function (state, id) {
  state.inventory = state.inventory.filter(function (it) { return it.id !== id; });
  if (state.selected === id) state.selected = null;
  return state;
};

// The suspect's memory: record that something happened, and count repeats.
INK.remember = function (state, key) {
  state.memory[key] = true;
  const countKey = key + 'Count';
  if (typeof state.memory[countKey] === 'number') state.memory[countKey]++;
};

// A short narration line, shown for a few seconds under the scene.
INK.narrate = function (state, text, now) {
  state.narration = text;
  state.narrationUntil = now + 4200;
};

// Open a dialogue box. options is an array of { id, label } or null.
INK.say = function (state, speaker, text, options) {
  state.dialogue = { speaker: speaker, text: text, options: options || null };
};

INK.closeDialogue = function (state) {
  state.dialogue = null;
};

// The case is closed: the confession lands and the ending screen takes over.
INK.closeCase = function (state) {
  state.phase = 'ending';
  state.memory.confessed = true;
  state.endingLines = [
    'Mr. Finch left the Grand Bijou at 8:15 — not nine.',
    'The letter was written at this desk, in this ink.',
    'The clock kept the key. The drawer kept the stub.',
    'The suspect remembered everything. So did the detective.',
  ];
};
