import { Food, Production, Trade } from '../../world/Yields';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { growthLimit } from '../../city-improvement/lib/growthLimit';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** The food a city that can grow has to spare each turn, where its tiles have it: a citizen's, if one stops working. */
export const GROWS_WITH = 2;

/** What a shield is worth beside a tile's trade. */
export const SHIELD = 2;

interface Worth {
  tile: Tile;
  food: number;
  worth: number;
}

/**
 * Puts those of `city`'s citizens who work the land where they do the most good: with food enough to grow, or only to feed
 *  it once it can't grow for want of an Aqueduct or a Hospital, unless it riots, as an
 *  Entertainer to calm it has to be fed; and beyond that where they make the most shields and trade.
 *  Placed for food first, as a person's are to begin with, they'd never make the shields for one.
 */
export const workTiles = (
  city: City,
  game: Pick<
    Game,
    | 'cityGrowth'
    | 'cityImprovements'
    | 'playerResearch'
    | 'landMasses'
    | 'playerWorlds'
    | 'rules'
    | 'terrainFeatures'
    | 'workedTiles'
  >
): void => {
  const { workedTiles } = game,
    now = workedTiles
      .getByCity(city)
      .filter((worked) => worked.tile() !== city.tile()),
    seen = game.playerWorlds.getByPlayer(city.player()),
    rules = city.tileYieldRules(),
    worthOf = (tile: Tile): Worth => {
      const yields = city.tileYields(tile, rules),
        [food, shields, trade] = [Food, Production, Trade].map((Type) =>
          reduceYield(yields, Type)
        );

      return { tile, food, worth: shields * SHIELD + trade };
    },
    tiles = city
      .tiles()
      .entries()
      .filter(
        (tile) =>
          tile !== city.tile() &&
          (workedTiles.getByTile(tile)?.city() === city ||
            (workedTiles.tileCanBeWorkedBy(tile, city) && seen.includes(tile)))
      )
      .map(worthOf)
      .sort((a, b) => b.worth - a.worth || b.food - a.food),
    working = tiles.slice(0, now.length),
    idle = tiles.slice(now.length),
    yields = city.yields(),
    wanted =
      growthLimit(game.cityGrowth.getByCity(city), game) === null ||
      game.rules
        .process(CivilDisorder, city, yields)
        .some((riots: boolean): boolean => riots)
        ? GROWS_WITH
        : 0;
  // What the food is short by, if they all worked the best of the rest.
  let short =
    wanted -
    reduceYield(yields, Food) +
    now.reduce((total, worked) => total + worthOf(worked.tile()).food, 0) -
    working.reduce((total, { food }) => total + food, 0);

  // One at a time, whichever change costs the least for the food it brings.
  while (short > 0) {
    let best: [from: number, to: number, food: number, cost: number] | null =
      null;

    working.forEach((from, index) =>
      idle.forEach((to, other) => {
        const food = Math.min(to.food - from.food, short),
          cost = (from.worth - to.worth) / food;

        if (food > 0 && (best === null || cost < best[3])) {
          best = [index, other, to.food - from.food, cost];
        }
      })
    );

    if (best === null) {
      break;
    }

    const [index, other, food] = best as [number, number, number, number];

    [working[index], idle[other]] = [idle[other], working[index]];
    short -= food;
  }

  const chosen = new Set(working.map(({ tile }) => tile)),
    leaves = now.filter((worked) => !chosen.has(worked.tile())),
    kept = new Set(now.map((worked) => worked.tile()));

  if (leaves.length === 0) {
    return;
  }

  workedTiles.unregister(...leaves);
  workedTiles.register(
    ...[...chosen]
      .filter((tile) => !kept.has(tile))
      .map((tile) => new WorkedTile(tile, city))
  );
};

export default workTiles;
