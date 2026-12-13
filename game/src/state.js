// state.js — the battle state: units, grid, movement ranges, combat and turns.
// Pure logic, no drawing: render.js and input.js sit on top of this.

import { UNIT_TYPES, TERRAIN, MISSIONS, HEROES } from './data.js';
import { mulberry32, rollPercent } from './rng.js';

export const TILE = 56;
export const COLS = 12;
export const ROWS = 9;

let nextId = 1;

export function makeUnit(side, spec, x, y) {
  const t = UNIT_TYPES[spec.type];
  return {
    id: nextId++, side, type: spec.type, name: spec.name || t.name,
    glyph: t.glyph, color: t.color, dark: t.dark,
    hp: t.hp, maxHp: t.hp, move: t.move, range: t.range,
    damage: t.damage, hit: t.hit, speed: t.speed,
    ability: t.ability, abilityText: t.abilityText, blurb: t.blurb,
    x, y, moved: false, acted: false, alive: true,
  };
}

export function newBattle(missionIndex, seed) {
  const mission = MISSIONS[missionIndex];
  const rng = mulberry32(seed);
  const grid = mission.map.map((row) => row.split(''));
  const units = [];
  HEROES.forEach((h, i) => {
    const p = mission.heroes[i];
    units.push(makeUnit('player', h, p.x, p.y));
  });
  mission.enemies.forEach((e) => units.push(makeUnit('enemy', e, e.x, e.y)));
  return {
    mission, missionIndex, rng, grid, units,
    turn: 1, phase: 'player', // 'player' | 'enemy' | 'won' | 'lost'
    selectedId: null, hover: null,
    log: [`Mission ${mission.id} — ${mission.name}`, mission.brief],
    floats: [], // {x, y, text, color, ttl}
    kills: 0, damageDealt: 0, gold: 0,
    lastAction: null, // {kind, text} shown in the preview strip
  };
}

export function terrainAt(battle, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return TERRAIN[battle.grid[y][x]] ?? TERRAIN['.'];
}

export function unitAt(battle, x, y) {
  return battle.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function isPassable(battle, x, y) {
  const t = terrainAt(battle, x, y);
  return t && t.moveCost !== Infinity;
}

// Breadth-first movement range for a unit, honouring terrain costs and
// blocking by other units (the unit's own tile is free).
export function moveRange(battle, unit) {
  const key = (x, y) => `${x},${y}`;
  const cost = new Map([[key(unit.x, unit.y), 0]]);
  const queue = [[unit.x, unit.y]];
  while (queue.length) {
    const [x, y] = queue.shift();
    const spent = cost.get(key(x, y));
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!isPassable(battle, nx, ny)) continue;
      const other = unitAt(battle, nx, ny);
      if (other && other !== unit) continue;
      const nc = spent + terrainAt(battle, nx, ny).moveCost;
      if (nc > unit.move) continue;
      if (!cost.has(key(nx, ny)) || cost.get(key(nx, ny)) > nc) {
        cost.set(key(nx, ny), nc);
        queue.push([nx, ny]);
      }
    }
  }
  cost.delete(key(unit.x, unit.y));
  return cost; // Map "x,y" -> move cost
}

// Tiles a unit can attack from its current tile (Manhattan distance).
export function attackRange(battle, unit) {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const d = Math.abs(x - unit.x) + Math.abs(y - unit.y);
      if (d >= 1 && d <= unit.range) tiles.push({ x, y });
    }
  }
  return tiles;
}

function adjacentAllies(battle, unit) {
  return battle.units.filter(
    (u) => u.alive && u.side === unit.side && u !== unit &&
      Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) === 1,
  );
}

function emberlordAura(battle, unit) {
  // Emberlord grants +2 damage to nearby enemy allies.
  return battle.units.some(
    (u) => u.alive && u.type === 'emberlord' && u.side === unit.side && u !== unit &&
      Math.abs(u.x - unit.x) + Math.abs(u.y - unit.y) <= 2,
  ) ? 2 : 0;
}

export function damagePreview(battle, attacker, defender) {
  let dmg = attacker.damage;
  const dist = Math.abs(attacker.x - defender.x) + Math.abs(attacker.y - defender.y);
  if (attacker.type === 'ranger' && dist >= 3) dmg += 2; // Longshot
  dmg += emberlordAura(battle, attacker);
  if (defender.side === 'player') {
    // Bulwark: a Vanguard next to the defender soaks 2 damage.
    const guard = adjacentAllies(battle, defender).some((a) => a.type === 'vanguard');
    if (guard) dmg = Math.max(1, dmg - 2);
  }
  const terrain = terrainAt(battle, defender.x, defender.y);
  const hit = Math.max(25, Math.min(98, attacker.hit - terrain.defense * 12));
  return { damage: dmg, hit, dist };
}

export function resolveAttack(battle, attacker, defender) {
  const { damage, hit } = damagePreview(battle, attacker, defender);
  const struck = rollPercent(battle.rng, hit);
  let dealt = 0;
  if (struck) {
    dealt = damage;
    defender.hp = Math.max(0, defender.hp - dealt);
    if (attacker.side === 'player') battle.damageDealt += dealt;
    if (defender.hp === 0) {
      defender.alive = false;
      if (attacker.side === 'player') { battle.kills++; battle.gold += 15; }
    }
    battle.floats.push({ x: defender.x, y: defender.y, text: `-${dealt}`, color: '#ffd34d', ttl: 60 });
    // Ember Burst: half damage to enemies standing beside the target.
    if (attacker.type === 'mystic') {
      for (const u of battle.units) {
        if (u.alive && u.side !== attacker.side && u !== defender &&
            Math.abs(u.x - defender.x) + Math.abs(u.y - defender.y) === 1) {
          const splash = Math.max(1, Math.floor(dealt / 2));
          u.hp = Math.max(0, u.hp - splash);
          if (u.hp === 0) { u.alive = false; if (attacker.side === 'player') { battle.kills++; battle.gold += 15; } }
          battle.floats.push({ x: u.x, y: u.y, text: `-${splash}`, color: '#e8a0ff', ttl: 60 });
        }
      }
    }
  } else {
    battle.floats.push({ x: defender.x, y: defender.y, text: 'MISS', color: '#cfe3ff', ttl: 60 });
  }
  const verb = struck ? `hits ${defender.name} for ${dealt}` : `misses ${defender.name}`;
  battle.log.push(`${attacker.name} ${verb} (${hit}% to hit).`);
  if (battle.log.length > 40) battle.log = battle.log.slice(-40);
  battle.lastAction = { kind: struck ? 'hit' : 'miss', text: `${attacker.name} ${verb}` };
  attacker.acted = true;
  checkEnd(battle);
  return struck;
}

export function resolveHeal(battle, cleric, ally) {
  const amount = Math.min(7, ally.maxHp - ally.hp);
  ally.hp += amount;
  battle.floats.push({ x: ally.x, y: ally.y, text: `+${amount}`, color: '#8dff9a', ttl: 60 });
  battle.log.push(`${cleric.name} mends ${ally.name} for ${amount}.`);
  cleric.acted = true;
}

export function moveUnit(battle, unit, x, y) {
  unit.x = x; unit.y = y; unit.moved = true;
  battle.log.push(`${unit.name} moves to (${x + 1}, ${y + 1}).`);
}

export function selectedUnit(battle) {
  return battle.units.find((u) => u.id === battle.selectedId) || null;
}

export function playerUnits(battle) {
  return battle.units.filter((u) => u.alive && u.side === 'player');
}

export function enemyUnits(battle) {
  return battle.units.filter((u) => u.alive && u.side === 'enemy');
}

// Turn order: all living units, fastest first; the active unit is the first
// living player unit that can still act, or the first enemy during its phase.
export function turnOrder(battle) {
  return [...battle.units].filter((u) => u.alive)
    .sort((a, b) => b.speed - a.speed || a.id - b.id);
}

export function endPlayerTurn(battle) {
  for (const u of playerUnits(battle)) { u.moved = false; u.acted = false; }
  battle.phase = 'enemy';
  battle.selectedId = null;
  battle.log.push(`— Turn ${battle.turn}: the ember clan moves —`);
}

export function endEnemyTurn(battle) {
  for (const u of enemyUnits(battle)) { u.moved = false; u.acted = false; }
  battle.turn++;
  battle.phase = 'player';
  battle.log.push(`— Turn ${battle.turn}: your move —`);
}

export function checkEnd(battle) {
  if (battle.phase === 'won' || battle.phase === 'lost') return;
  if (enemyUnits(battle).length === 0) {
    battle.phase = 'won';
    const bonus = Math.max(0, (battle.mission.par - battle.turn) * 10);
    battle.gold += 50 + bonus;
    battle.log.push(`Victory! The ${battle.mission.name} map is yours. +${50 + bonus} gold.`);
  } else if (playerUnits(battle).length === 0) {
    battle.phase = 'lost';
    battle.log.push('Your squad has fallen. The map is lost.');
  }
}

export function readyPlayerUnits(battle) {
  return playerUnits(battle).filter((u) => !u.acted);
}
