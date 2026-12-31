import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Ocean } from '../../world/Terrains';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TileReassigned from '@civ-clone/core-city/Rules/TileReassigned';
import { civ1Distance, stepsBetween } from '../../world/lib/civ1Distance';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

export type BordersGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'goodyHuts'
  | 'playerWorlds'
  | 'rules'
  | 'workedTiles'
>;

/** What a city's borders first grow at, and how many times more each time after. */
export const FIRST_EXPANSION = 10;
export const BORDER_FACTOR = 10;
export const HIGHEST_LEVEL = 5;

/** Ocean is only ever claimed this near a city. */
export const OCEAN_RANK = 2;

/** How many times the borders of a city with `culture` have grown. */
export const borderLevel = (culture: number): number => {
  let level = 0,
    next = FIRST_EXPANSION;

  while (level < HIGHEST_LEVEL && culture >= next) {
    level++;
    next *= BORDER_FACTOR;
  }

  return level;
};

/** What a city with `culture` needs for its borders to grow again, or `null` when they never will. */
export const nextExpansion = (culture: number): number | null => {
  const level = borderLevel(culture);

  return level === HIGHEST_LEVEL
    ? null
    : FIRST_EXPANSION * BORDER_FACTOR ** level;
};

export const cultureOf = (city: City, game: Pick<Game, 'extension'>): number =>
  game.extension(cultureStores).getByCity(city)?.value() ?? 0;

// What the last ring takes in that the others' sum would leave out, as steps along the longer axis and the shorter.
const alsoInLastRing = ['5,4', '6,2'];

/** Which of the rings round `centre` a tile is in, from 1. */
const ringOf = (centre: Tile, tile: Tile): number =>
  alsoInLastRing.includes(String(stepsBetween(centre, tile)))
    ? HIGHEST_LEVEL + 1
    : civ1Distance(centre, tile);

const rings = new WeakMap<Tile, Map<number, [Tile, number][]>>();

/** The tiles as many rings from `centre` as a city whose borders have grown `level` times claims, each with its ring. */
export const claimedFrom = (centre: Tile, level: number): [Tile, number][] => {
  const known = rings.get(centre) ?? new Map<number, [Tile, number][]>();

  rings.set(centre, known);

  if (!known.has(level)) {
    known.set(
      level,
      centre
        .getSurroundingArea(level + 1)
        .entries()
        .map((tile): [Tile, number] => [tile, ringOf(centre, tile)])
        .filter(([, rank]) => rank <= level + 1)
    );
  }

  return known.get(level)!;
};

type Claim = { city: City; rank: number; culture: number; order: number };

const beats = (claim: Claim, other: Claim): boolean =>
  claim.rank !== other.rank
    ? claim.rank < other.rank
    : claim.culture !== other.culture
    ? claim.culture > other.culture
    : claim.order < other.order;

/**
 * Which city each tile belongs to: the one it is fewest rings from, then the one with more culture, then the older. A
 *  tile nobody claims between two of one civilization's, across it from corner to corner, is theirs too.
 */
export const claims = (game: BordersGame, founded?: City): Map<Tile, City> => {
  const best = new Map<Tile, Claim>();

  // The registry has them in the order they were founded: but for one just `founded`, which may not be there yet.
  [
    ...new Set([
      ...game.cities.filter((city) => !city.destroyed()),
      ...(founded === undefined ? [] : [founded]),
    ]),
  ].forEach((city, order) => {
    const culture = cultureOf(city, game);

    claimedFrom(city.tile(), borderLevel(culture)).forEach(([tile, rank]) => {
      if (rank > OCEAN_RANK && tile.terrain() instanceof Ocean) {
        return;
      }

      const claim = { city, culture, order, rank },
        other = best.get(tile);

      if (other === undefined || beats(claim, other)) {
        best.set(tile, claim);
      }
    });
  });

  const owned = new Map<Tile, City>(
      [...best].map(([tile, { city }]) => [tile, city])
    ),
    filled = new Map<Tile, City>();

  owned.forEach((city, tile) => {
    const [across, beyond] = [
      [tile.neighbour('se'), 'se'],
      [tile.neighbour('sw'), 'sw'],
    ] as unknown as [Tile | null, 'se' | 'sw'][];

    [across, beyond].forEach(([gap, direction]) => {
      if (
        gap === null ||
        owned.has(gap) ||
        filled.has(gap) ||
        gap.terrain() instanceof Ocean
      ) {
        return;
      }

      const opposite = gap.neighbour(direction);

      if (
        opposite !== null &&
        owned.get(opposite)?.player() === city.player()
      ) {
        filled.set(gap, city);
      }
    });
  });

  filled.forEach((city, tile) => owned.set(tile, city));

  return owned;
};

/** `player` sees `tiles`, and those beside them. */
export const reveal = (
  { playerWorlds }: Pick<Game, 'playerWorlds'>,
  player: Player,
  tiles: Tile[]
): void =>
  playerWorlds
    .filter((playerWorld) => playerWorld.player() === player)
    .forEach((playerWorld) => {
      const unseen = [
        ...new Set(tiles.flatMap((tile) => [tile, ...tile.getNeighbours()])),
      ].filter((tile) => !playerWorld.includes(tile));

      if (unseen.length > 0) {
        playerWorld.register(...unseen);
      }
    });

/** No city goes on working a tile that is no longer its player's: it chooses another. */
export const releaseLostTiles = (game: BordersGame): void => {
  const owners = game.extension(tileOwners);

  game.workedTiles
    .filter(
      (workedTile) =>
        workedTile.tile() !== workedTile.city().tile() &&
        owners.ownerOf(workedTile.tile()) !== workedTile.city().player()
    )
    .forEach((workedTile) => {
      game.workedTiles.unregister(workedTile);
      game.rules.process(TileReassigned, workedTile.city(), workedTile.tile());
    });
};

/** Works out every border again, and has what changed take effect. */
export const drawBorders = (game: BordersGame, founded?: City): void => {
  const owners = game.extension(tileOwners),
    wanted = claims(game, founded),
    gained = new Map<Player, Tile[]>();

  owners
    .filter((holding) => wanted.get(holding.tile()) !== holding.city())
    .forEach((holding) => owners.unregister(holding));

  wanted.forEach((city, tile) => {
    if (owners.cityOf(tile) !== null) {
      return;
    }

    owners.claim(tile, city);
    gained.set(city.player(), [...(gained.get(city.player()) ?? []), tile]);
  });

  gained.forEach((tiles, player) => reveal(game, player, tiles));
  releaseLostTiles(game);
};

/** A city that changed hands took its tiles with it, which changes none of what is held: so they are told of again. */
export const tellOfTiles = (city: City, game: BordersGame): void =>
  game
    .extension(tileOwners)
    .tilesOf(city)
    .forEach((tile) => {
      game.engine.emit('territory:changed', tile);
    });

export default drawBorders;
