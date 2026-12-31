import { ArmyUnit, Explorer, Scout, Settlers, Workers } from '../Units';
import { nationOf, setNation } from './nationOf';
import { Game } from '@civ-clone/core-game';
import { Land } from '../Types';
import Player from '@civ-clone/core-player/Player';
import Taken from '../Rules/Unit/Taken';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { unitEntry } from '../unitTable';

/** What was captured on a tile from one player, and what was destroyed as it was no use: the names of their kinds. */
export interface Haul {
  from: Player;
  captured: string[];
  destroyed: string[];
}

export type CaptureGame = Pick<
  Game,
  'engine' | 'extension' | 'playerResearch' | 'rules' | 'units'
>;

/** Whether `unit` can't defend itself at all: those who work, settle and explore, and guns. */
export const isDefenceless = (unit: Unit): boolean =>
  unit instanceof Land &&
  (unit instanceof ArmyUnit
    ? unit.defence().value()
    : unitEntry(unit)?.defence ?? unit.defence().value()) === 0;

/** Whether `unit` captures whom it finds without a defence. The barbarians only destroy them. */
export const canCapture = (unit: Unit): boolean =>
  unit instanceof Land &&
  !isBarbarian(unit.player()) &&
  unit.attack().value() > 0;

const foreignersOn = (tile: Tile, player: Player, game: CaptureGame): Unit[] =>
  game.units
    .getByTile(tile)
    .filter((unit) => unit.player() !== player && !unit.destroyed());

/** Whether there is somebody else's unit on `tile`, and none that can defend it. */
export const isUndefended = (
  tile: Tile,
  player: Player,
  game: CaptureGame
): boolean => {
  const others = foreignersOn(tile, player, game);

  return others.length > 0 && others.every(isDefenceless);
};

// Guns are used only by those who know how to make them.
const canUse = (unit: Unit, player: Player, game: CaptureGame): boolean => {
  const entry = unitEntry(unit);

  return (
    unit instanceof Workers ||
    unit instanceof Scout ||
    unit instanceof Explorer ||
    (entry?.bombard !== undefined &&
      !entry.neverBuilt &&
      (entry.advance === undefined ||
        game.playerResearch.getByPlayer(player).completed(entry.advance)))
  );
};

// What becomes of `unit`: those who now serve `by`'s player, which is nobody if it was destroyed.
const take = (unit: Unit, by: Unit, game: CaptureGame): Unit[] => {
  const player = by.player(),
    nation = nationOf(unit, game),
    tile = unit.tile();

  game.rules.process(Taken, unit, by);

  if (unit instanceof Settlers) {
    unit.destroy(player);

    // Only its own people found a civilization's cities, so they are put to work.
    return [1, 2].map((): Unit => {
      const workers = new Workers(null, player, tile, game.rules);

      workers.moves().set(0);
      setNation(workers, nation, game);

      return workers;
    });
  }

  if (!canUse(unit, player, game)) {
    unit.destroy(player);

    return [];
  }

  unit.transfer(player);
  setNation(unit, nation, game);

  return [unit];
};

/** Has `by`'s player take everybody else's units on `tile`, none of which can defend themselves. */
export const captureAll = (by: Unit, tile: Tile, game: CaptureGame): void => {
  const hauls = new Map<Player, Haul>();

  const all = foreignersOn(tile, by.player(), game).filter(isDefenceless),
    // Those who are kept first: with its last Settlers gone, a civilization can be gone, and all else it has with it.
    kept = all.filter((unit) => canUse(unit, by.player(), game));

  [...kept, ...all.filter((unit) => !kept.includes(unit))].forEach(
    (unit): void => {
      if (unit.destroyed()) {
        return;
      }

      const from = unit.player(),
        haul = hauls.get(from) ?? { from, captured: [], destroyed: [] },
        name = unit.sourceClass().name,
        taken = take(unit, by, game);

      haul.captured.push(...taken.map((each) => each.sourceClass().name));

      if (taken.length === 0) {
        haul.destroyed.push(name);
      }

      hauls.set(from, haul);
    }
  );

  hauls.forEach((haul): void => {
    game.engine.emit('units:captured', by, haul, tile);
  });
};
