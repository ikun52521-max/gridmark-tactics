// data.js — the game's own units, terrain and missions. All names, art and
// numbers are original to Gridmark; nothing is copied from a commercial game.

// Terrain codes used in mission maps (one character per tile).
// '.' plains, 'F' forest, 'H' hill, 'W' water (impassable), 'R' rock (impassable),
// 'B' bridge (plains that crosses water, drawn as planks).
export const TERRAIN = {
  '.': { name: 'Plains', moveCost: 1, defense: 0, color: '#5d7d43', edge: '#48633a' },
  F: { name: 'Forest', moveCost: 2, defense: 1, color: '#2f5d33', edge: '#234a28' },
  H: { name: 'Hill', moveCost: 2, defense: 1, color: '#8a7a52', edge: '#6f6242' },
  W: { name: 'Water', moveCost: Infinity, defense: 0, color: '#2e6f8e', edge: '#245a73' },
  R: { name: 'Rock', moveCost: Infinity, defense: 0, color: '#5a5f66', edge: '#43474d' },
  B: { name: 'Bridge', moveCost: 1, defense: 0, color: '#8a6b45', edge: '#6f5638' },
};

// Unit types. range is attack range in tiles, move is tiles per turn,
// hit is base hit chance, speed sets the turn order.
export const UNIT_TYPES = {
  vanguard: {
    name: 'Vanguard', short: 'VAN', glyph: '⚔', color: '#e8b64c', dark: '#9a7420',
    hp: 26, move: 4, range: 1, damage: 8, hit: 92, speed: 5,
    ability: 'Bulwark', abilityText: 'Adjacent allies take 2 less damage.',
    blurb: 'A shield-bearer who holds the line.',
  },
  ranger: {
    name: 'Ranger', short: 'RNG', glyph: '➶', color: '#7ec850', dark: '#4a7d2e',
    hp: 17, move: 4, range: 4, damage: 6, hit: 88, speed: 7,
    ability: 'Longshot', abilityText: '+2 damage at range 3 or more.',
    blurb: 'A hunter whose arrows find gaps in armour.',
  },
  mystic: {
    name: 'Mystic', short: 'MYS', glyph: '✦', color: '#b78ce8', dark: '#7a4fb0',
    hp: 15, move: 3, range: 3, damage: 9, hit: 84, speed: 6,
    ability: 'Ember Burst', abilityText: 'Hits the target and enemies beside it for half damage.',
    blurb: 'A spark-caller who burns whole knots of foes.',
  },
  cleric: {
    name: 'Cleric', short: 'CLR', glyph: '✚', color: '#f2e6c8', dark: '#b09a5e',
    hp: 18, move: 4, range: 3, damage: 3, hit: 90, speed: 6,
    ability: 'Mend', abilityText: 'Heals an ally for 7 instead of attacking.',
    blurb: 'A lantern-keeper who mends what battle breaks.',
  },
  raider: {
    name: 'Raider', short: 'RDR', glyph: '🗡', color: '#e05c4c', dark: '#93301f',
    hp: 14, move: 4, range: 1, damage: 6, hit: 86, speed: 5,
    ability: 'Rush', abilityText: 'Moves 1 extra tile when it starts far away.',
    blurb: 'A ember-clan cutthroat.',
  },
  skirmisher: {
    name: 'Skirmisher', short: 'SKR', glyph: '➹', color: '#ef8a4c', dark: '#a85a24',
    hp: 11, move: 5, range: 2, damage: 5, hit: 88, speed: 8,
    ability: 'Skitter', abilityText: 'Fast and hard to pin down.',
    blurb: 'A quick ember-clan dart-thrower.',
  },
  brute: {
    name: 'Brute', short: 'BRT', glyph: '♜', color: '#d96a8a', dark: '#96405c',
    hp: 30, move: 3, range: 1, damage: 10, hit: 82, speed: 3,
    ability: 'Heavy', abilityText: 'Slow, but every blow lands hard.',
    blurb: 'An ember-clan wall of muscle.',
  },
  emberlord: {
    name: 'Emberlord', short: 'EMB', glyph: '♛', color: '#ff5a3c', dark: '#a83220',
    hp: 42, move: 3, range: 2, damage: 11, hit: 86, speed: 4,
    ability: 'Crown of Embers', abilityText: 'Nearby raiders deal +2 damage.',
    blurb: 'The ember-clan chief. End him and the clan breaks.',
  },
};

export const HEROES = [
  { type: 'vanguard', name: 'Bram' },
  { type: 'ranger', name: 'Lyra' },
  { type: 'mystic', name: 'Fen' },
  { type: 'cleric', name: 'Pip' },
];

// Each mission is a rectangle of terrain rows plus starting positions.
// Player units deploy on the left, enemies on the right.
export const MISSIONS = [
  {
    id: 1,
    name: 'Ember Crossing',
    brief: 'The ember clan holds the river bridge. Drive them off and take the crossing.',
    par: 6,
    map: [
      '............',
      '.FF....HH...',
      '.FF..WW.....',
      '....WWWW.BB',
      '....WWWW.BB',
      '....WWWW...',
      '.HH....FF..',
      '............',
      '............',
    ],
    heroes: [{ x: 0, y: 3 }, { x: 0, y: 4 }, { x: 1, y: 2 }, { x: 1, y: 5 }],
    enemies: [
      { type: 'raider', x: 9, y: 3 }, { type: 'raider', x: 9, y: 4 },
      { type: 'skirmisher', x: 10, y: 2 }, { type: 'skirmisher', x: 10, y: 6 },
    ],
  },
  {
    id: 2,
    name: 'Thornwood Ambush',
    brief: 'Raiders wait in the thornwood. Use the forest for cover and pick them apart.',
    par: 8,
    map: [
      '............',
      '.FF.FF..HH..',
      '.FF.FF.RR...',
      '..F....RR.FF',
      '....HH...FF.',
      '.FF..HH....',
      '..FF...FF..',
      '.HH..FF.FF.',
      '............',
    ],
    heroes: [{ x: 0, y: 4 }, { x: 1, y: 3 }, { x: 1, y: 5 }, { x: 0, y: 6 }],
    enemies: [
      { type: 'raider', x: 8, y: 2 }, { type: 'raider', x: 9, y: 4 },
      { type: 'skirmisher', x: 10, y: 1 }, { type: 'skirmisher', x: 10, y: 7 },
      { type: 'brute', x: 9, y: 6 }, { type: 'raider', x: 8, y: 5 },
    ],
  },
  {
    id: 3,
    name: 'The Ashen Keep',
    brief: 'The Emberlord waits in his keep. Break his guard and end the clan.',
    par: 10,
    map: [
      '............',
      '.RR....FF...',
      '.RR..WWWW..',
      '....WWWW.RR',
      '..HH.WWWW..',
      '....WWWW.HH',
      '.FF..WWWW..',
      '...FF...RR.',
      '............',
    ],
    heroes: [{ x: 0, y: 4 }, { x: 1, y: 3 }, { x: 1, y: 5 }, { x: 0, y: 6 }],
    enemies: [
      { type: 'emberlord', x: 10, y: 4 },
      { type: 'brute', x: 9, y: 3 }, { type: 'brute', x: 9, y: 5 },
      { type: 'raider', x: 8, y: 2 }, { type: 'raider', x: 8, y: 6 },
      { type: 'skirmisher', x: 10, y: 1 }, { type: 'skirmisher', x: 10, y: 7 },
    ],
  },
];
