import Action from '@civ-clone/core-unit/Action';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import { Fortified } from '../../unit/UnitImprovements';
import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { Target, defenceAgainst, hitChance, targetsOn } from './targets';
import { leaveCrater } from './craters';
import { aimOf } from './stealth';
import PrecisionStrike from '../PrecisionStrike';
import { precisionTargetsOn } from './precision';
import { unitEntry } from '../../unit/unitTable';

/** The improvements that were lost to a shot, and not to anybody standing there. */
const shotAt = new WeakSet<TileImprovement>();

export const wasShotAt = (improvement: TileImprovement): boolean =>
  shotAt.has(improvement);

/** What a hit on `target` by `unit` does. */
const hit = (unit: Unit, target: Target, action: Action, game: Game): void => {
  if (target.kind === 'unit') {
    const [left] = target.unit.hitPoints();

    if (left <= 1) {
      game.rules.process(Defeated, target.unit, unit, action);

      return;
    }

    target.unit.setDamage(target.unit.damage() + 1);

    // Out in the open it is shaken out of where it had dug in.
    if (game.cities.getByTile(target.unit.tile()) === null) {
      game.unitImprovements
        .getByUnit(target.unit)
        .filter((improvement) => improvement instanceof Fortified)
        .forEach((improvement) =>
          game.unitImprovements.unregister(improvement)
        );
    }

    return;
  }

  if (target.kind === 'citizen') {
    game.cityGrowth.getByCity(target.city).shrink();

    return;
  }

  if (target.kind === 'building') {
    target.building.destroy();

    return;
  }

  shotAt.add(target.improvement);
  game.rules.process(Pillaged, target.improvement.tile(), target.improvement);
};

/** Fires each of `unit`'s shots at `tile`, and returns what was hit. */
export const strike = (
  unit: Unit,
  tile: Tile,
  action: Action,
  game: Game
): Target[] => {
  const { strength, rate } = unitEntry(unit)!.bombard!,
    struck: Target[] = [],
    picked = aimOf(unit),
    // One picked out of a stack takes every shot for as long as it stands.
    aim =
      picked !== null
        ? (): Target[][] =>
            picked.destroyed()
              ? []
              : [
                  [
                    {
                      kind: 'unit',
                      unit: picked,
                      defence: defenceAgainst(unit, picked, game),
                    },
                  ],
                ]
        : action instanceof PrecisionStrike
        ? precisionTargetsOn
        : targetsOn,
    pick = <T>(from: T[]): T => from[Math.floor(game.rng() * from.length)];

  for (let shot = 0; shot < rate; shot++) {
    const kinds = aim(unit, tile, game);

    if (kinds.length === 0) {
      break;
    }

    const target = pick(pick(kinds));

    if (game.rng() < hitChance(strength, target.defence)) {
      hit(unit, target, action, game);
      struck.push(target);
    }
  }

  leaveCrater(unit, tile, struck, game);

  return struck;
};

export default strike;
