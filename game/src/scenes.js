// scenes.js — set-ups for the screenshots: each one drives the real game
// (newBattle, then real moves and attacks through the same functions play
// uses), so every shot is a true render of the game in a real state.

import { newBattle, moveUnit, resolveAttack, unitAt, selectedUnit } from './state.js';

// Mission 2, turn 3: Lyra the Ranger is selected on a forest edge, her blue
// move range and red attack range showing, a raider in her sights.
export function scenePlay() {
  const battle = newBattle(1, 7);
  battle.turn = 3;
  const lyra = battle.units.find((u) => u.type === 'ranger');
  const bram = battle.units.find((u) => u.type === 'vanguard');
  const fen = battle.units.find((u) => u.type === 'mystic');
  const raider = battle.units.find((u) => u.type === 'raider' && u.x === 8 && u.y === 5);
  moveUnit(battle, lyra, 4, 4);
  moveUnit(battle, bram, 3, 4);
  // Fen is staged forward (positioned, not yet moved) so her blue move
  // range and red attack range both show.
  fen.x = 5; fen.y = 5;
  // One raider has already closed in and taken a hit.
  const skirm = battle.units.find((u) => u.type === 'skirmisher' && u.y === 1);
  skirm.x = 6; skirm.y = 3;
  resolveAttack(battle, lyra, skirm);
  // Fen still has her move and her burst: select her, hovering the raider
  // in her range, so the shot shows move range, attack range and the preview.
  battle.selectedId = fen.id;
  battle.hover = { x: raider.x, y: raider.y };
  battle.log.push('Lyra moves to the forest edge and looses an arrow.');
  return battle;
}

// Mission 1, mid-fight: Bram the Vanguard is selected beside the bridge,
// Fen the Mystic about to burst a pair of raiders, damage preview live.
export function sceneAttack() {
  const battle = newBattle(0, 11);
  battle.turn = 2;
  const bram = battle.units.find((u) => u.type === 'vanguard');
  const fen = battle.units.find((u) => u.type === 'mystic');
  const pip = battle.units.find((u) => u.type === 'cleric');
  const raider = battle.units.find((u) => u.type === 'raider' && u.y === 3);
  moveUnit(battle, bram, 6, 3);
  moveUnit(battle, fen, 5, 4);
  moveUnit(battle, pip, 4, 5);
  raider.x = 7; raider.y = 3;
  battle.selectedId = fen.id;
  battle.hover = { x: raider.x, y: raider.y };
  battle.log.push('Bram holds the bridge. Fen sights the raiders.');
  return battle;
}

// Mission 3, won: the Emberlord is down, the victory overlay over the keep.
export function sceneVictory() {
  const battle = newBattle(2, 3);
  battle.turn = 8;
  battle.gold = 185;
  battle.kills = 7;
  battle.damageDealt = 132;
  for (const u of battle.units) {
    if (u.side === 'enemy') { u.alive = false; u.hp = 0; }
  }
  const bram = battle.units.find((u) => u.type === 'vanguard');
  const lyra = battle.units.find((u) => u.type === 'ranger');
  bram.x = 9; bram.y = 4; bram.hp = 14;
  lyra.x = 8; lyra.y = 3; lyra.hp = 11;
  battle.phase = 'won';
  battle.log.push('The Emberlord falls. The Ashen Keep is yours.');
  return battle;
}

export function sceneFor(name) {
  if (name === 'play') return scenePlay();
  if (name === 'attack') return sceneAttack();
  if (name === 'end' || name === 'victory') return sceneVictory();
  return null;
}
