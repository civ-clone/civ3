import SmokingVolcano, { smokingVolcanoes } from '../SmokingVolcano';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import { Pollution } from '../../world/TileImprovements';
import Tile from '@civ-clone/core-world/Tile';
import { Volcano } from '../../world/Terrains';
import World from '@civ-clone/core-world/World';
import { yearOf } from '../../game-year/Rules/Turn/year';

/** How many years a volcano sleeps, taking the rules' number to be that. */
export const YEARS_ASLEEP = 5000;

/** How likely each tile of land around an eruption is to be laid waste. Ours: no source says how many are. */
export const LAID_WASTE = 1 / 2;

/** How likely a volcano is to wake in `turn`, by the years that go by in it. */
export const eruptionChance = (turn: number): number =>
  (yearOf(turn + 1) - yearOf(turn)) / YEARS_ASLEEP;

/** Buries what is around `tile`: the units, and all that was built there, under what leaves the land polluted. */
export const erupt = (tile: Tile, game: Game): Tile[] => {
  const wasted = tile
    .getNeighbours()
    .filter(
      (next) =>
        next.isLand() &&
        game.cities.getByTile(next) === null &&
        game.rng() < LAID_WASTE
    );

  [tile, ...wasted].forEach((next): void =>
    game.units.getByTile(next).forEach((unit): void => {
      if (!unit.destroyed()) {
        game.rules.process(Destroyed, unit, null);
      }
    })
  );

  wasted.forEach((next): void => {
    game.tileImprovements
      .getByTile(next)
      .filter((improvement) => !(improvement instanceof Pollution))
      .forEach((improvement) =>
        game.rules.process(Pillaged, next, improvement)
      );

    if (game.tileImprovements.getByTile(next).length === 0) {
      new Pollution(next, game.rules);
    }
  });

  return wasted;
};

/** A turn of the world's volcanoes: those that smoke come nearer to erupting, and others may begin to. */
export const stirVolcanoes = (
  world: World,
  turn: number,
  game: Game
): { smoking: Tile[]; erupted: Tile[] } => {
  const smoking = game.extension(smokingVolcanoes),
    erupted: Tile[] = [],
    woken: Tile[] = [];

  [...smoking.entries()].forEach((volcano): void => {
    volcano.pass();

    if (volcano.turnsLeft() <= 0) {
      smoking.unregister(volcano);
      erupt(volcano.tile(), game);
      erupted.push(volcano.tile());
    }
  });

  const chance = eruptionChance(turn);

  world
    .entries()
    .filter((tile) => tile.terrain() instanceof Volcano)
    .forEach((tile): void => {
      if (
        game.rng() < chance &&
        !erupted.includes(tile) &&
        !smoking.entries().some((volcano) => volcano.tile() === tile)
      ) {
        smoking.register(new SmokingVolcano(tile));
        woken.push(tile);
      }
    });

  return { smoking: woken, erupted };
};
