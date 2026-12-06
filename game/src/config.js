// The Inkwell Alibi — configuration.
// One clear job: every number the rest of the game agrees on. Canvas size, the
// 1920s office palette, the hotspot rectangles, and the constants of the clue
// chain (the alibi hour, the ticket time, the inventory slots).

var INK = window.INK || (window.INK = {});

INK.W = 1280;
INK.H = 800;

// The palette is a smoked-amber office: lamplight against rainy blue night.
INK.PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2b211b',
  wainscot: '#241a13',
  floor: '#1d150f',
  desk: '#5a3a22',
  deskEdge: '#7a5230',
  deskTop: '#6e4527',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  paper: '#e8dcc0',
  paperDark: '#cbbd97',
  ink: '#1c1a22',
  glass: '#1d2f45',
  rain: '#7fa8c9',
  lampGlow: 'rgba(255, 190, 90, 0.28)',
  lampLight: '#ffd98a',
  suit: '#23232e',
  suitLight: '#34344a',
  skin: '#e0b48f',
  skinShadow: '#b98a68',
  hair: '#2e2118',
  hat: '#1f1a16',
  shirt: '#e6ddc8',
  tie: '#6e1f1f',
  dialogue: '#171310',
  dialogueEdge: '#c9a227',
  inventory: '#14100c',
  inventoryEdge: '#4a3823',
  text: '#efe6cf',
  textDim: '#b8a888',
  accent: '#d8b45a',
  danger: '#b3402e',
  ok: '#7ba05b',
};

// The story's numbers. The suspect swears he left the theatre at nine;
// the ticket stub inside the locked drawer says 8:15.
INK.ALIBI_HOUR = 9;
INK.TICKET_TIME = '8:15';
INK.CLOCK_START_HOUR = 7;

// Hotspots: rectangles in canvas space, drawn in render order. Each one the
// player can point at must look usable, so every entry carries its label.
INK.HOTSPOTS = [
  { id: 'window',  label: 'Rainy window — the Grand Bijou across the street', x: 64,  y: 74,  w: 236, h: 296 },
  { id: 'clock',   label: 'Wind the desk clock',                              x: 148, y: 428, w: 132, h: 118 },
  { id: 'letter',  label: 'Read the torn letter',                             x: 372, y: 540, w: 158, h: 74 },
  { id: 'inkwell', label: 'Examine the inkwell',                              x: 556, y: 538, w: 84,  h: 62 },
  { id: 'suspect', label: 'Question Mr. Finch',                               x: 668, y: 168, w: 296, h: 384 },
  { id: 'drawer',  label: 'Open the desk drawer',                             x: 992, y: 556, w: 208, h: 116 },
];

// Inventory strip geometry (bottom bar, always on screen).
INK.INVENTORY = { x: 0, y: 748, w: 1280, h: 52, slot: 96, gap: 12, startX: 24 };

// Dialogue box geometry (bottom overlay, only while talking or reading).
INK.DIALOGUE_BOX = { x: 36, y: 596, w: 1208, h: 138 };

// The three questions the detective can put to the suspect.
INK.QUESTIONS = [
  { id: 'alibi',  label: '“Where were you at nine o’clock?”' },
  { id: 'letter', label: '“This letter. It was written in this office.”' },
  { id: 'ink',    label: '“Your cuffs are stained with my ink.”' },
];

// Deterministic random: mulberry32, so a ?seed= renders the same rain twice.
INK.rng = function (seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

INK.clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
INK.pointIn = function (px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
};
