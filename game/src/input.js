// input.js — mouse and keyboard play: select a unit, move on a blue tile,
// attack on a red tile, heal with the Cleric, and the buttons.

import { TILE, COLS, ROWS, moveRange, attackRange, unitAt, selectedUnit, resolveAttack, resolveHeal, moveUnit, endPlayerTurn } from './state.js';
import { BOARD_X, BOARD_Y, missionButtonRects } from './render.js';
import { sfx } from './audio.js';

export function tileFromEvent(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = Math.floor(((event.clientX - rect.left) * scaleX - BOARD_X) / TILE);
  const y = Math.floor(((event.clientY - rect.top) * scaleY - BOARD_Y) / TILE);
  return { x, y };
}

function pointIn(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function attachInput(canvas, game) {
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = tileFromEvent(canvas, event);
    if (game.screen === 'battle' && game.battle) game.battle.hover = { x, y };
  });

  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);

    if (game.screen === 'title') {
      for (const r of missionButtonRects(game.cleared)) {
        if (pointIn(px, py, r)) { game.startMission(r.mission); return; }
      }
      return;
    }

    const battle = game.battle;
    if (!battle || battle.phase === 'won' || battle.phase === 'lost') return;

    // Buttons first.
    for (const b of game.buttons) {
      if (!b.disabled && pointIn(px, py, b)) { b.onClick(); return; }
    }
    if (battle.phase !== 'player') return;

    const { x, y } = tileFromEvent(canvas, event);
    if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return;
    const clicked = unitAt(battle, x, y);
    const selected = selectedUnit(battle);

    // Clicking one of your own units selects it.
    if (clicked && clicked.side === 'player' && !clicked.acted) {
      battle.selectedId = clicked.id;
      sfx.select();
      return;
    }
    if (!selected) return;

    // Cleric heal: click a wounded ally in range.
    if (selected.type === 'cleric' && clicked && clicked.side === 'player' && clicked !== selected && clicked.hp < clicked.maxHp) {
      const dist = Math.abs(x - selected.x) + Math.abs(y - selected.y);
      if (dist >= 1 && dist <= selected.range && !selected.acted) {
        resolveHeal(battle, selected, clicked);
        sfx.heal();
        return;
      }
    }

    // Attack: click an enemy inside attack range.
    if (clicked && clicked.side === 'enemy' && !selected.acted) {
      const dist = Math.abs(x - selected.x) + Math.abs(y - selected.y);
      if (dist >= 1 && dist <= selected.range) {
        const struck = resolveAttack(battle, selected, clicked);
        if (struck) sfx.hit(); else sfx.miss();
        return;
      }
    }

    // Move: click a tile inside the blue move range.
    if (!selected.moved) {
      const range = moveRange(battle, selected);
      if (range.has(`${x},${y}`)) {
        moveUnit(battle, selected, x, y);
        sfx.move();
        // After moving, an enemy in range stays targetable; keep the unit selected.
        return;
      }
    }

    // Clicking elsewhere deselects.
    battle.selectedId = null;
  });

  window.addEventListener('keydown', (event) => {
    if (game.screen !== 'battle' || !game.battle) return;
    const battle = game.battle;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (battle.phase === 'player') game.endTurn();
    } else if (event.key === 'r' || event.key === 'R') {
      game.startMission(battle.missionIndex);
    } else if (event.key === 'm' || event.key === 'M') {
      game.screen = 'title';
    } else if ((event.key === 'n' || event.key === 'N') && battle.phase === 'won') {
      game.nextMission();
    } else if (event.key === 'Escape') {
      battle.selectedId = null;
    }
  });
}
