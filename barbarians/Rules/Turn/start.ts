import { Galley, Horseman, Warrior } from '../../../unit/Units';
import stepsBetween from '../../../unit/lib/steps';
import barbarianPlayer, {
  BarbarianPlayerGame,
} from '../../lib/barbarianPlayer';
import { BarbarianCamp } from '../../BarbarianCamp';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { HorsebackRiding } from '../../../science/Advances';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
import Tile from '@civ-clone/core-world/Tile';
import Turn from '@civ-clone/core-turn-based-game/Turn';
import Unit from '@civ-clone/core-unit/Unit';
import Uprising, { uprisings } from '../../Uprising';
import World from '@civ-clone/core-world/World';
import anyoneHas from '../../lib/anyoneHas';
import { eraIndex } from '../../../science/lib/era';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import spawnUnits from '../../lib/spawnUnits';
import { terrainEntry } from '../../../world/terrainTable';
import worldOf from '../../lib/worldOf';

export type CampsGame = BarbarianPlayerGame &
  Pick<
    Game,
    | 'cities'
    | 'extension'
    | 'goodyHuts'
    | 'playerResearch'
    | 'tileImprovements'
    | 'units'
  >;

/** How likely a camp is to appear each turn for each 1,000 tiles of land, and each camp to send somebody out. */
export const CAMP_CHANCE = 0.08;
export const PARTY_CHANCE = 0.1;

/** The most camps there are, for each 1,000 tiles of land. */
export const CAMPS_PER_THOUSAND = 12;

/** The first turn there are any. */
export const FIRST_CAMP_TURN = 10;

/** Nearer than this to a city or to another camp, nobody settles. */
export const CAMP_DISTANCE = 4;

/** How many horsemen each camp sends when the second civilization reaches a new era. */
export const UPRISING = 8;

const campsIn = (game: CampsGame): BarbarianCamp[] =>
  game.tileImprovements.filter(
    (improvement) => improvement instanceof BarbarianCamp
  );

/** Whether somebody of a civilization's stands on or beside `tile`, or it is within their borders. */
const watched = (tile: Tile, game: CampsGame): boolean =>
  holderOf(tile) !== null ||
  [tile, ...tile.getNeighbours()].some((near) =>
    game.units.getByTile(near).some((unit) => !isBarbarian(unit.player()))
  );

const near = (tile: Tile, others: { tile(): Tile }[]): boolean =>
  others.some((other) => stepsBetween(tile, other.tile()) < CAMP_DISTANCE);

/** Where a camp could stand. */
export const campSites = (world: World, game: CampsGame): Tile[] => {
  const camps = campsIn(game),
    cities = game.cities.entries().filter((city) => !city.destroyed());

  return world
    .entries()
    .filter(
      (tile) =>
        tile.isLand() &&
        terrainEntry(tile.terrain())?.city === true &&
        game.goodyHuts.getByTile(tile) === null &&
        !near(tile, camps) &&
        !near(tile, cities) &&
        !watched(tile, game)
    );
};

/** Who comes out of a camp. */
export const raider = (game: CampsGame): typeof Unit =>
  anyoneHas(game.playerResearch, HorsebackRiding) ? Horseman : Warrior;

/** Puts `count` raiders on a camp's tile, or a ship with one aboard beside one on a coast that can't be left by land. */
const send = (
  camp: BarbarianCamp,
  count: number,
  world: World,
  game: CampsGame
): void => {
  const player = barbarianPlayer(game, world),
    tile = camp.tile(),
    Raider = raider(game);

  if (tile.getNeighbours().some((neighbour) => neighbour.isLand())) {
    spawnUnits(player, tile, new Array(count).fill(Raider), game.rules);

    return;
  }

  for (const water of tile
    .getNeighbours()
    .filter((neighbour) => game.units.getByTile(neighbour).length === 0)) {
    const [ship] = spawnUnits(player, water, [Galley], game.rules);

    if (ship !== undefined) {
      spawnUnits(player, water, [Raider], game.rules, ship as any);

      return;
    }
  }
};

/** Whether two civilizations have reached an era that only one, or none, had before `turn`. */
const eraReached = (game: CampsGame): number => {
  const eras = civilizations(
    game.playerResearch.map((research) => research.player()),
    game.rules
  )
    .map((player) => eraIndex(game.playerResearch.getByPlayer(player)))
    .sort((a, b) => b - a);

  return eras[1] ?? 0;
};

/**
 * Barbarians live in camps on land nobody watches. Each turn another camp may appear, with somebody in it, and each camp
 *  may send somebody out; and all of them do, on horseback, when the second civilization reaches a new era.
 */
export const getRules = (game: CampsGame): Start[] => {
  return [
    new Start(
      'civ3-barbarians:turn/start/camps',
      new Criterion((turn: Turn): boolean => turn.value() >= FIRST_CAMP_TURN),
      new Effect((): void => {
        const world = worldOf(game);

        if (world === null) {
          return;
        }

        const camps = campsIn(game),
          reached = eraReached(game),
          [last] = game.extension(uprisings).entries(),
          uprising = last !== undefined && reached > last.era();

        if (last === undefined) {
          game.extension(uprisings).register(new Uprising(reached));
        } else {
          last.set(reached);
        }

        camps.forEach((camp) => {
          if (uprising || game.rng() < PARTY_CHANCE) {
            send(camp, uprising ? UPRISING : 1, world, game);
          }
        });

        if (uprising && camps.length > 0) {
          game.engine.emit('barbarians:era-uprising', reached);
        }

        const thousands =
          world.entries().filter((tile) => tile.isLand()).length / 1000;

        if (
          camps.length >= CAMPS_PER_THOUSAND * thousands ||
          game.rng() >= CAMP_CHANCE * thousands
        ) {
          return;
        }

        const sites = campSites(world, game);

        if (sites.length === 0) {
          return;
        }

        const site = sites[Math.floor(game.rng() * sites.length)];

        // Nobody camps where nobody may stand.
        if (
          spawnUnits(barbarianPlayer(game, world), site, [Warrior], game.rules)
            .length > 0
        ) {
          new BarbarianCamp(site, game.rules);
        }
      })
    ),
  ];
};

export default getRules;
