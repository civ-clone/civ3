import {
  Airport,
  Harbour,
  Palace,
} from '../../city-improvement/CityImprovements';
import { Astronomy, Magnetism, Navigation } from '../../science/Advances';
import { Coast, Ocean, Sea } from '../../world/Terrains';
import { Loan, Resource } from '@civ-clone/base-trade-network/TradeRoutes';
import { Railroad, Road } from '../../world/TileImprovements';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { Naval } from '../../unit/Types';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { TradeNetwork } from '@civ-clone/base-trade-network/TradeNetwork';
import { atWar } from '../../diplomacy/lib/standing';
import { colonyOn } from '../../colonies/lib/colonies';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { loansOf } from '@civ-clone/base-deal-term-resource/lending';
import { resourceEntry } from '../resourceTable';

const networks = new WeakMap<Game, TradeNetwork>();

/** Civilization III's roads, Harbors and Airports, for the trade network. */
const makeNetwork = (game: Game): TradeNetwork => {
  const areAtWar = (player: Player, other: Player): boolean =>
      atWar({ interactionRegistry: game.interactions } as any, player, other),
    withOne = (cities: City[], Improvement: typeof CityImprovement): City[] =>
      cities.filter((city) =>
        game.cityImprovements
          .getByCity(city)
          .some((improvement) => improvement instanceof Improvement)
      );

  return new TradeNetwork(
    {
      cityImprovementRegistry: game.cityImprovements,
      cityRegistry: game.cities,
      interactionRegistry: game.interactions,
      playerResearchRegistry: game.playerResearch,
      tileImprovementRegistry: game.tileImprovements,
      turn: game.turn,
    },
    {
      airports: (_, cities) => withOne(cities, Airport),
      capital: (_, cities) => withOne(cities, Palace)[0] ?? null,
      // Nobody trades by road through the land of those they are at war with.
      carriesTrade: (player) => (tile) => {
        const holder = holderOf(tile);

        return (
          (holder === null || holder === player || !areAtWar(player, holder)) &&
          game.tileImprovements
            .getByTile(tile)
            .some(
              (improvement) =>
                improvement instanceof Road || improvement instanceof Railroad
            )
        );
      },
      // Nor by water past a ship of theirs, or of the barbarians.
      closedTo: (player) =>
        new Set(
          game.units
            .filter(
              (unit) =>
                unit instanceof Naval &&
                !unit.destroyed() &&
                unit.player() !== player &&
                unit.tile().isWater() &&
                (isBarbarian(unit.player()) || areAtWar(player, unit.player()))
            )
            .map((unit) => unit.tile())
        ),
      loansOf: (player): Loan[] => loansOf(game, player),
      ports: (_, cities) => withOne(cities, Harbour),
      // The Coast always, the Sea with Astronomy, and the Ocean with Navigation or Magnetism.
      sails: (player) => {
        const research = game.playerResearch.getByPlayer(player),
          sea = research.completed(Astronomy),
          ocean =
            research.completed(Navigation) || research.completed(Magnetism);

        return (tile) => {
          const terrain = tile.terrain();

          return (
            terrain instanceof Coast ||
            (sea && terrain instanceof Sea) ||
            (ocean && terrain instanceof Ocean)
          );
        };
      },
      // A strategic resource or luxury they know of, on land they or their colony hold.
      supplies: (player) => {
        const research = game.playerResearch.getByPlayer(player);

        return (tile: Tile): Resource[] =>
          game.cities.getByTile(tile)?.player() !== player &&
          holderOf(tile) !== player &&
          colonyOn(tile, game)?.player() !== player
            ? []
            : game.terrainFeatures
                .getByTerrain(tile.terrain())
                .map(resourceEntry)
                .filter(
                  (entry) =>
                    entry !== null &&
                    entry.kind !== 'bonus' &&
                    (entry.revealedBy === undefined ||
                      research.completed(entry.revealedBy))
                )
                .map((entry) => entry!.resource);
      },
    }
  );
};

/** `game`'s trade network: one for all the rules that ask. */
export const networkOf = (game: Game): TradeNetwork => {
  const network = networks.get(game) ?? makeNetwork(game);

  networks.set(game, network);

  return network;
};

export default networkOf;
