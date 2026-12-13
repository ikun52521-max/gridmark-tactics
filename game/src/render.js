// render.js — every pixel Gridmark draws: the board, the units, the turn
// order, the unit card, the log and the title / victory / defeat screens.

import { TILE, COLS, ROWS, terrainAt, moveRange, attackRange, unitAt, turnOrder, damagePreview } from './state.js';
import { TERRAIN } from './data.js';

export const BOARD_X = 24;
export const BOARD_Y = 72;
export const PANEL_X = 720;
export const PANEL_W = 536;

function tileXY(x, y) {
  return { px: BOARD_X + x * TILE, py: BOARD_Y + y * TILE };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTerrain(ctx, battle) {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const t = terrainAt(battle, x, y);
      const { px, py } = tileXY(x, y);
      ctx.fillStyle = t.color;
      ctx.fillRect(px, py, TILE, TILE);
      // Tile texture: a few speckles so plains do not look flat.
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      if ((x * 7 + y * 13) % 3 === 0) ctx.fillRect(px + 10, py + 12, 8, 5);
      if ((x * 5 + y * 11) % 4 === 0) ctx.fillRect(px + 34, py + 36, 9, 4);
      if (battle.grid[y][x] === 'F') {
        ctx.fillStyle = '#1d4023';
        ctx.beginPath(); ctx.arc(px + 18, py + 22, 11, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 38, py + 34, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3f7a44';
        ctx.beginPath(); ctx.arc(px + 16, py + 20, 8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(px + 36, py + 32, 9, 0, Math.PI * 2); ctx.fill();
      } else if (battle.grid[y][x] === 'H') {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.moveTo(px + 8, py + 44); ctx.lineTo(px + 28, py + 14); ctx.lineTo(px + 48, py + 44); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.moveTo(px + 22, py + 22); ctx.lineTo(px + 28, py + 14); ctx.lineTo(px + 34, py + 22); ctx.closePath(); ctx.fill();
      } else if (battle.grid[y][x] === 'W') {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px + 10, py + 18); ctx.quadraticCurveTo(px + 28, py + 12, px + 46, py + 18); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px + 10, py + 38); ctx.quadraticCurveTo(px + 28, py + 32, px + 46, py + 38); ctx.stroke();
      } else if (battle.grid[y][x] === 'R') {
        ctx.fillStyle = '#6d7278';
        ctx.beginPath(); ctx.moveTo(px + 12, py + 44); ctx.lineTo(px + 20, py + 16); ctx.lineTo(px + 40, py + 12); ctx.lineTo(px + 48, py + 44); ctx.closePath(); ctx.fill();
      } else if (battle.grid[y][x] === 'B') {
        ctx.fillStyle = '#6f5638';
        for (let i = 0; i < 4; i++) ctx.fillRect(px + 4, py + 6 + i * 13, TILE - 8, 4);
      }
      ctx.strokeStyle = t.edge;
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 0.5, py + 0.5, TILE - 1, TILE - 1);
    }
  }
  // Coordinate labels along the edges.
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  for (let x = 0; x < COLS; x++) ctx.fillText(String(x + 1), BOARD_X + x * TILE + TILE / 2, BOARD_Y - 6);
  for (let y = 0; y < ROWS; y++) ctx.fillText(String.fromCharCode(65 + y), BOARD_X - 10, BOARD_Y + y * TILE + TILE / 2 + 4);
}

function drawRanges(ctx, battle, selected) {
  if (!selected || battle.phase !== 'player') return;
  if (!selected.moved) {
    const range = moveRange(battle, selected);
    ctx.fillStyle = 'rgba(90,160,255,0.30)';
    for (const key of range.keys()) {
      const [x, y] = key.split(',').map(Number);
      const { px, py } = tileXY(x, y);
      ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
    }
  }
  if (!selected.acted) {
    const tiles = attackRange(battle, selected);
    for (const t of tiles) {
      const target = unitAt(battle, t.x, t.y);
      const { px, py } = tileXY(t.x, t.y);
      if (target && target.side === 'enemy') {
        ctx.fillStyle = 'rgba(255,70,50,0.45)';
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
        ctx.strokeStyle = '#ff6a55'; ctx.lineWidth = 2;
        ctx.strokeRect(px + 3, py + 3, TILE - 6, TILE - 6);
      } else if (!target) {
        ctx.fillStyle = 'rgba(255,90,70,0.16)';
        ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
      }
    }
  }
}

function drawHover(ctx, battle) {
  const h = battle.hover;
  if (!h || h.x < 0 || h.x >= COLS || h.y < 0 || h.y >= ROWS) return;
  const { px, py } = tileXY(h.x, h.y);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, TILE - 2, TILE - 2);
  const t = terrainAt(battle, h.x, h.y);
  const u = unitAt(battle, h.x, h.y);
  ctx.fillStyle = 'rgba(20,26,36,0.9)';
  ctx.fillRect(px + 4, py - 26, 150, 22);
  ctx.fillStyle = '#dfe8f2';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(u ? `${u.name} — ${t.name}` : t.name, px + 10, py - 11);
}

function drawUnits(ctx, battle) {
  for (const u of battle.units) {
    if (!u.alive) continue;
    const { px, py } = tileXY(u.x, u.y);
    const cx = px + TILE / 2, cy = py + TILE / 2;
    const done = u.moved && u.acted;
    ctx.globalAlpha = done ? 0.55 : 1;
    // Side ring + token.
    ctx.fillStyle = u.side === 'player' ? '#2b6cb0' : '#a83226';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = u.color;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = u.side === 'player' ? '#bcd8ff' : '#ffc4b8';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    if (battle.selectedId === u.id) {
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#141a24';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(u.glyph, cx, cy + 1);
    // HP bar.
    const w = 40;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(cx - w / 2, py + TILE - 9, w, 6);
    ctx.fillStyle = u.hp / u.maxHp > 0.5 ? '#6fdc6f' : u.hp / u.maxHp > 0.25 ? '#f2c14e' : '#e05c4c';
    ctx.fillRect(cx - w / 2, py + TILE - 9, w * (u.hp / u.maxHp), 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(`${u.hp}/${u.maxHp}`, cx, py + TILE - 14);
    ctx.globalAlpha = 1;
  }
  // Floating combat numbers.
  ctx.textAlign = 'center';
  for (const f of battle.floats) {
    const { px, py } = tileXY(f.x, f.y);
    ctx.globalAlpha = Math.min(1, f.ttl / 30);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(f.text, px + TILE / 2, py + 12 - (60 - f.ttl) * 0.4);
  }
  ctx.globalAlpha = 1;
  ctx.textBaseline = 'alphabetic';
}

function drawTopBar(ctx, battle, screen) {
  ctx.fillStyle = '#10151d';
  ctx.fillRect(0, 0, 1280, 56);
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('GRIDMARK', 24, 38);
  ctx.fillStyle = '#8fa3b8';
  ctx.font = '15px sans-serif';
  ctx.fillText('turn-based tactics', 168, 37);
  if (screen === 'battle') {
    ctx.fillStyle = '#dfe8f2';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`Mission ${battle.mission.id} — ${battle.mission.name}`, 420, 36);
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Turn ${battle.turn}  ·  Gold ${battle.gold}  ·  Kills ${battle.kills}`, 760, 36);
    ctx.textAlign = 'right';
    ctx.fillStyle = battle.phase === 'player' ? '#8dff9a' : battle.phase === 'enemy' ? '#ff9a8a' : '#ffd34d';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(battle.phase === 'player' ? 'YOUR TURN' : battle.phase === 'enemy' ? 'ENEMY TURN' : battle.phase.toUpperCase(), 1256, 36);
    ctx.textAlign = 'left';
  }
}

function drawButtons(ctx, buttons) {
  for (const b of buttons) {
    ctx.fillStyle = b.disabled ? '#2a3442' : b.hot ? '#3d6fb4' : '#26303e';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a5a6e';
    ctx.lineWidth = 1;
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.stroke();
    ctx.fillStyle = b.disabled ? '#6a7a8c' : '#e8eef4';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 5);
    ctx.textAlign = 'left';
  }
}

function drawPanel(ctx, battle, selected) {
  const x = PANEL_X, w = PANEL_W;
  // Turn order.
  ctx.fillStyle = '#1e2836';
  roundRect(ctx, x, 72, w, 200, 8); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('TURN ORDER', x + 16, 96);
  const order = turnOrder(battle);
  order.forEach((u, i) => {
    const y = 104 + i * 14;
    ctx.fillStyle = u.side === 'player' ? '#7fb8ff' : '#ff9a8a';
    ctx.font = (battle.selectedId === u.id ? 'bold ' : '') + '12px sans-serif';
    ctx.fillText(`${i + 1}. ${u.name} (${u.type})`, x + 16, y + 8);
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '11px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`SPD ${u.speed}  HP ${u.hp}/${u.maxHp}${u.acted ? '  · done' : ''}`, x + w - 16, y + 8);
    ctx.textAlign = 'left';
  });

  // Selected unit card.
  ctx.fillStyle = '#1e2836';
  roundRect(ctx, x, 284, w, 148, 8); ctx.fill();
  if (selected) {
    ctx.fillStyle = selected.color;
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(`${selected.glyph} ${selected.name} — ${selected.ability}`, x + 16, 312);
    ctx.fillStyle = '#dfe8f2';
    ctx.font = '14px sans-serif';
    ctx.fillText(selected.blurb, x + 16, 336);
    ctx.fillText(selected.abilityText, x + 16, 356);
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '14px monospace';
    ctx.fillText(`HP ${selected.hp}/${selected.maxHp}   Move ${selected.move}   Range ${selected.range}   Dmg ${selected.damage}   Hit ${selected.hit}%   Spd ${selected.speed}`, x + 16, 380);
    ctx.fillText(`Terrain: ${terrainAt(battle, selected.x, selected.y).name} (+${terrainAt(battle, selected.x, selected.y).defense} defence)`, x + 16, 398);
    ctx.fillStyle = '#ffd34d';
    ctx.font = '13px sans-serif';
    ctx.fillText(selected.moved ? 'Moved ✓' : 'Can move — click a blue tile', x + 16, 420);
    ctx.fillText(selected.acted ? 'Acted ✓' : 'Can act — click a red tile to attack', x + 200, 420);
  } else {
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText('Click one of your units to select it.', x + 16, 332);
    ctx.fillText('Blue tiles: where it can move. Red tiles: enemies it can hit.', x + 16, 356);
    ctx.fillText('Hover a tile to see its terrain. Press Space to end the turn.', x + 16, 380);
  }

  // Battle log.
  ctx.fillStyle = '#1e2836';
  roundRect(ctx, x, 444, w, 132, 8); ctx.fill();
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('BATTLE LOG', x + 16, 468);
  ctx.fillStyle = '#c7d3de';
  ctx.font = '13px sans-serif';
  const lines = battle.log.slice(-5);
  lines.forEach((line, i) => ctx.fillText(line.slice(0, 78), x + 16, 490 + i * 16));

  // Hint strip.
  ctx.fillStyle = '#8fa3b8';
  ctx.font = '13px sans-serif';
  ctx.fillText('Click a unit, then a blue tile to move, then a red tile to attack.  Space: end turn.  R: restart mission.  M: missions.', 24, 612);
  if (battle.lastAction) {
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(`Last action: ${battle.lastAction.text}`, 24, 640);
  }
  // Attack preview for a hovered enemy while a unit is selected.
  if (selected && !selected.acted && battle.hover) {
    const target = unitAt(battle, battle.hover.x, battle.hover.y);
    if (target && target.side === 'enemy') {
      const dist = Math.abs(target.x - selected.x) + Math.abs(target.y - selected.y);
      if (dist >= 1 && dist <= selected.range) {
        const p = damagePreview(battle, selected, target);
        ctx.fillStyle = '#ffd34d';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText(`${selected.name} → ${target.name}:  ${p.hit}% to hit, ${p.damage} damage${selected.type === 'cleric' ? '' : ''}`, 24, 668);
      }
    }
    if (selected.type === 'cleric') {
      const ally = unitAt(battle, battle.hover.x, battle.hover.y);
      if (ally && ally.side === 'player' && ally !== selected && ally.hp < ally.maxHp) {
        const dist = Math.abs(ally.x - selected.x) + Math.abs(ally.y - selected.y);
        if (dist >= 1 && dist <= selected.range) {
          ctx.fillStyle = '#8dff9a';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText(`${selected.name} → ${ally.name}: Mend heals 7 HP`, 24, 668);
        }
      }
    }
  }
}

function drawTitle(ctx, cleared) {
  ctx.fillStyle = '#141a24';
  ctx.fillRect(0, 56, 1280, 664);
  // Decorative mini-grid.
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 12; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#1a2230' : '#1e2836';
      ctx.fillRect(90 + x * 56, 150 + y * 42, 54, 40);
    }
  }
  ctx.fillStyle = '#ffd34d';
  ctx.font = 'bold 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GRIDMARK', 640, 130);
  ctx.fillStyle = '#dfe8f2';
  ctx.font = '22px sans-serif';
  ctx.fillText('A turn-based tactics game of grids, ranges and hard choices.', 640, 168);
  ctx.fillStyle = '#8fa3b8';
  ctx.font = '16px sans-serif';
  ctx.fillText('Command four heroes against the ember clan. Move on the grid, mind the terrain,', 640, 200);
  ctx.fillText('and end the Emberlord — three maps, one campaign.', 640, 224);
  ctx.textAlign = 'left';
}

export function missionButtonRects(cleared) {
  // Returns the clickable rects for the three missions on the title screen.
  const rects = [];
  const names = ['Ember Crossing', 'Thornwood Ambush', 'The Ashen Keep'];
  const descs = ['Take the river bridge. 4 foes.', 'Fight in the thornwood. 6 foes.', 'End the Emberlord. 7 foes.'];
  for (let i = 0; i < 3; i++) {
    rects.push({ x: 190 + i * 310, y: 300, w: 280, h: 150, mission: i, label: `Mission ${i + 1}`, name: names[i], desc: descs[i], cleared: !!cleared[i] });
  }
  return rects;
}

function drawTitleMissions(ctx, cleared) {
  for (const r of missionButtonRects(cleared)) {
    ctx.fillStyle = r.cleared ? '#24382a' : '#1e2836';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = r.cleared ? '#6fdc6f' : '#4a5a6e';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(r.label + (r.cleared ? '  ✓ CLEARED' : ''), r.x + 18, r.y + 32);
    ctx.fillStyle = '#e8eef4';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(r.name, r.x + 18, r.y + 62);
    ctx.fillStyle = '#8fa3b8';
    ctx.font = '14px sans-serif';
    ctx.fillText(r.desc, r.x + 18, r.y + 90);
    ctx.fillStyle = '#7fb8ff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Click to play →', r.x + 18, r.y + 122);
  }
  ctx.fillStyle = '#8fa3b8';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Mouse to select and move · Keyboard: Space ends the turn, R restarts, M returns here', 640, 500);
  ctx.textAlign = 'left';
}

function drawEndOverlay(ctx, battle) {
  const won = battle.phase === 'won';
  ctx.fillStyle = 'rgba(10,14,20,0.94)';
  ctx.fillRect(0, 56, 1280, 664);
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#8dff9a' : '#ff9a8a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(won ? 'VICTORY' : 'DEFEAT', 640, 300);
  ctx.fillStyle = '#dfe8f2';
  ctx.font = '20px sans-serif';
  ctx.fillText(
    won
      ? `${battle.mission.name} is yours — ${battle.kills} foes fallen, ${battle.damageDealt} damage dealt, ${battle.gold} gold earned.`
      : 'Your squad has fallen. The ember clan keeps the map — for now.',
    640, 350,
  );
  ctx.fillStyle = '#8fa3b8';
  ctx.font = '16px sans-serif';
  ctx.fillText(won ? 'Press N for the next mission, or M for the mission list.' : 'Press R to try the mission again, or M for the mission list.', 640, 390);
  ctx.textAlign = 'left';
}

export function render(ctx, game) {
  ctx.clearRect(0, 0, 1280, 720);
  drawTopBar(ctx, game.battle, game.screen);
  if (game.screen === 'title') {
    drawTitle(ctx, game.cleared);
    drawTitleMissions(ctx, game.cleared);
    return;
  }
  const battle = game.battle;
  drawTerrain(ctx, battle);
  drawRanges(ctx, battle, battle.units.find((u) => u.id === battle.selectedId) || null);
  drawUnits(ctx, battle);
  drawHover(ctx, battle);
  drawPanel(ctx, battle, battle.units.find((u) => u.id === battle.selectedId) || null);
  drawButtons(ctx, game.buttons);
  if (battle.phase === 'won' || battle.phase === 'lost') drawEndOverlay(ctx, battle);
}
