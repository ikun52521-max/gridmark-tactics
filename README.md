[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ikun52521-max/gridmark-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/ikun52521-max/gridmark-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# Gridmark — Turn-Based Tactics

A complete, original turn-based tactics game: command four heroes — Bram the
Vanguard, Lyra the Ranger, Fen the Mystic and Pip the Cleric — across three
maps against the ember clan, and end the Emberlord in the Ashen Keep.

## How it plays

- **Grid tactics**: a 12×9 board with plains, forest, hills, water and rock.
  Terrain costs movement and grants defence, so positioning matters.
- **Move and attack ranges**: click a hero to see its blue move range and red
  attack range; hover an enemy for a live preview (hit chance and damage).
- **Four heroes, four abilities**: Bulwark (adjacent allies take less damage),
  Longshot (+2 damage at range 3+), Ember Burst (splash damage to neighbours),
  Mend (heal an ally instead of attacking).
- **Turn order**: every living unit acts in speed order, shown in the side
  panel; the enemy clan takes its turn after yours, advancing on your squad.
- **Three missions**: Ember Crossing, Thornwood Ambush and The Ashen Keep —
  each a map that ends in victory or defeat, with a battle log, gold and kills.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in desktop Chrome. Click a hero, click a blue
tile to move, click a red tile to attack. Space ends the turn, R restarts the
mission, M returns to the mission list.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hyfder3x&utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
