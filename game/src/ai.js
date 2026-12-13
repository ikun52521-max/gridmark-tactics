// ai.js — the enemy turn. Each enemy walks toward the nearest hero it can
// reach, then attacks if a hero is in range. Simple, readable, and beatable.

import { moveRange, attackRange, unitAt, resolveAttack, terrainAt } from './state.js';

function nearestHero(battle, unit) {
  let best = null; let bestDist = Infinity;
  for (const h of battle.units) {
    if (!h.alive || h.side !== 'player') continue;
    const d = Math.abs(h.x - unit.x) + Math.abs(h.y - unit.y);
    if (d < bestDist) { bestDist = d; best = h; }
  }
  return { hero: best, dist: bestDist };
}

function reachableAttackTile(battle, unit, hero) {
  // The best tile inside move range from which the hero is in attack range.
  const range = moveRange(battle, unit);
  let best = null; let bestScore = Infinity;
  for (const key of range.keys()) {
    const [x, y] = key.split(',').map(Number);
    const d = Math.abs(x - hero.x) + Math.abs(y - hero.y);
    if (d >= 1 && d <= unit.range) {
      const score = range.get(key) * 2 + (terrainAt(battle, x, y).defense ? -1 : 0);
      if (score < bestScore) { bestScore = score; best = { x, y }; }
    }
  }
  return best;
}

function closestMoveTile(battle, unit, hero) {
  const range = moveRange(battle, unit);
  let best = null; let bestDist = Infinity;
  for (const key of range.keys()) {
    const [x, y] = key.split(',').map(Number);
    const d = Math.abs(x - hero.x) + Math.abs(y - hero.y);
    if (d < bestDist) { bestDist = d; best = { x, y }; }
  }
  return best;
}

export function runEnemyTurn(battle, done) {
  // Step through the enemies one at a time so the player can watch the turn.
  const queue = battle.units.filter((u) => u.alive && u.side === 'enemy')
    .sort((a, b) => b.speed - a.speed || a.id - b.id);
  let i = 0;
  const step = () => {
    if (battle.phase !== 'enemy') { done(); return; }
    if (i >= queue.length) { done(); return; }
    const unit = queue[i++];
    if (!unit.alive) { step(); return; }
    const { hero } = nearestHero(battle, unit);
    if (!hero) { step(); return; }
    const dist = Math.abs(hero.x - unit.x) + Math.abs(hero.y - unit.y);
    if (dist > unit.range) {
      // Raiders rush: +1 move when the hero is far away.
      if (unit.type === 'raider' && dist > unit.move + 1) unit._rush = true;
      const tile = reachableAttackTile(battle, unit, hero) || closestMoveTile(battle, unit, hero);
      if (tile) {
        const range = moveRange(battle, unit);
        const key = `${tile.x},${tile.y}`;
        const cost = range.get(key) ?? unit.move;
        const extra = unit._rush ? 1 : 0;
        if (cost <= unit.move + extra) { unit.x = tile.x; unit.y = tile.y; }
        unit._rush = false;
        battle.log.push(`${unit.name} advances.`);
      }
    }
    // Attack the weakest hero in range, if any.
    const targets = attackRange(battle, unit)
      .map((t) => unitAt(battle, t.x, t.y))
      .filter((u) => u && u.alive && u.side === 'player')
      .sort((a, b) => a.hp - b.hp);
    if (targets.length) resolveAttack(battle, unit, targets[0]);
    unit.moved = true; unit.acted = true;
    setTimeout(step, 420);
  };
  step();
}
