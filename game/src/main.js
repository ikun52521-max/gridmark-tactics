// main.js — bootstrap: title screen, mission flow, the enemy turn, the
// render loop, and the ?shot= hooks the screenshots use to show real states
// of the game.

import { newBattle, endPlayerTurn, endEnemyTurn, checkEnd } from './state.js';
import { runEnemyTurn } from './ai.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { sceneFor } from './scenes.js';
import { sfx } from './audio.js';
import { MISSIONS } from './data.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot') || params.get('scene');

const game = {
  screen: 'title',
  battle: null,
  cleared: [false, false, false],
  buttons: [],
  startMission(index) {
    this.battle = newBattle(index, 20261213 + index * 101);
    this.screen = 'battle';
    this.refreshButtons();
  },
  nextMission() {
    const next = this.battle.missionIndex + 1;
    if (next < MISSIONS.length) this.startMission(next);
    else this.screen = 'title';
  },
  endTurn() {
    const battle = this.battle;
    if (!battle || battle.phase !== 'player') return;
    endPlayerTurn(battle);
    this.refreshButtons();
    runEnemyTurn(battle, () => {
      checkEnd(battle);
      if (battle.phase === 'won') {
        this.cleared[battle.missionIndex] = true;
        sfx.win();
      } else if (battle.phase === 'lost') {
        sfx.lose();
      } else {
        endEnemyTurn(battle);
      }
      this.refreshButtons();
    });
  },
  refreshButtons() {
    const battle = this.battle;
    const busy = !battle || battle.phase !== 'player';
    this.buttons = [
      {
        x: 720, y: 592, w: 170, h: 40, label: 'End Turn (Space)',
        disabled: busy, hot: true,
        onClick: () => this.endTurn(),
      },
      {
        x: 902, y: 592, w: 170, h: 40, label: 'Restart (R)',
        disabled: !battle,
        onClick: () => battle && this.startMission(battle.missionIndex),
      },
      {
        x: 1084, y: 592, w: 170, h: 40, label: 'Missions (M)',
        disabled: false,
        onClick: () => { this.screen = 'title'; },
      },
    ];
  },
};

// For the shot script and for debugging: the live game object.
window.__gridmark = game;

// A ?shot= URL opens a real battle state straight away.
if (shot && shot !== 'start') {
  const battle = sceneFor(shot);
  if (battle) {
    game.battle = battle;
    game.screen = 'battle';
    if (battle.phase === 'won') game.cleared[battle.missionIndex] = true;
    game.refreshButtons();
  }
} else {
  game.refreshButtons();
}

attachInput(canvas, game);

function loop() {
  if (game.battle) {
    for (const f of game.battle.floats) f.ttl--;
    game.battle.floats = game.battle.floats.filter((f) => f.ttl > 0);
  }
  render(ctx, game);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
