import { resistanceTo } from '../../../government/lib/relations';
import governmentOf from '../../../government/lib/governmentOf';
import { cultureOf } from '../../lib/borders';
import { BordersGame, drawBorders } from '../../lib/borders';
import { tellOfTiles } from '@civ-clone/base-territory/territory';
import { High, Low } from '@civ-clone/core-rule/Priorities';
import CanBeWorked from '@civ-clone/core-city/Rules/CanBeWorked';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Created from '@civ-clone/core-city/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Shrink from '@civ-clone/core-city-growth/Rules/Shrink';
import TerrainWorkSite from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import Tile from '@civ-clone/core-world/Tile';
import Transferred from '@civ-clone/core-city/Rules/Transferred';
import CityHeritage, { cityHeritages } from '../../CityHeritage';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { empireCulture, standingOf } from '../../lib/standing';
import { foreigners } from '../../Foreigners';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

export type ChangesGame = BordersGame &
  Pick<Game, 'cityGrowth' | 'playerGovernments' | 'rng' | 'turn'>;

/** What becomes of a city's borders, culture and people as it is founded, taken or lost. */
export const getRules = (
  game: ChangesGame
): (
  | CanBeWorked
  | CanFoundCity
  | Captured
  | Created
  | Destroyed
  | Shrink
  | TerrainWorkSite
  | Transferred
)[] => {
  const owners = game.extension(tileOwners),
    size = (city: City): number => game.cityGrowth.getByCity(city).size(),
    // Of a city just taken, how many of its people are of its new owner's nationality.
    cameHome = new WeakMap<City, number>(),
    // Its new owner's culture there starts from what they had before, if it was ever theirs. Its old owner's is kept.
    handOver = (city: City, player: Player, loser: Player): void => {
      const store = game.extension(cultureStores).forCity(city),
        people = game.extension(foreigners),
        theirs = people.forPlayer(city, loser),
        ours = people.of(city, player),
        turn = game.turn.value(),
        since = Math.max(
          game.extension(cityHeritages).getByCity(city)?.foundedOn() ?? 0,
          ...people.getByCity(city).map((entry) => entry.lostOn())
        );

      theirs.setCulture(store.value());
      theirs.setLost(turn, turn - since);
      store.add((ours?.culture() ?? 0) - store.value());

      // Their own people there are simply that again. How many there were, `resistance` needs to know.
      if (ours !== null) {
        people.unregister(ours);
      }

      cameHome.set(city, ours?.citizens() ?? 0);
      game.extension(cityHeritages).forCity(city).clear();
    };

  return [
    // First, before the city's citizen is given a tile to work, which has to be one of its own.
    new Created(
      'civ3-culture:city/created/borders',
      new High(),
      new Effect((city: City): void => {
        game
          .extension(cityHeritages)
          .register(new CityHeritage(city, game.turn.value()));
        drawBorders(game, city);
      })
    ),
    new Destroyed(
      'civ3-culture:city/destroyed/borders',
      new Effect((city: City): void => {
        const heritage = game.extension(cityHeritages).getByCity(city),
          people = game.extension(foreigners);

        if (heritage !== null) {
          game.extension(cityHeritages).unregister(heritage);
        }

        people.unregister(...people.getByCity(city));
        drawBorders(game);
      })
    ),
    new Captured(
      'civ3-culture:city/captured/culture',
      new High(),
      new Effect(
        (city: City, player: Player, loser: Player, cause: unknown): void => {
          handOver(city, player, loser);

          if (!isRevolt(cause)) {
            game
              .extension(cityHeritages)
              .forCity(city)
              .setTaken(game.turn.value(), loser);
          }

          drawBorders(game);
          tellOfTiles(game, city);
        }
      )
    ),
    // Last, once the city is the size its capture leaves it.
    new Captured(
      'civ3-culture:city/captured/resistance',
      new Low(),
      new Criterion((city: City): boolean => !city.destroyed()),
      new Effect(
        (city: City, player: Player, loser: Player, cause: unknown): void => {
          if (city.destroyed()) {
            return;
          }

          const people = game.extension(foreigners),
            others = people
              .getByCity(city)
              .filter((entry) => entry.player() !== loser)
              .reduce(
                (total, entry) => total + entry.citizens(),
                cameHome.get(city) ?? 0
              ),
            theirs = people.forPlayer(city, loser),
            // As they stood while the city was still the loser's.
            [first] = standingOf(
              empireCulture(player, game) - cultureOf(city, game),
              empireCulture(loser, game) + theirs.culture()
            ).resistance,
            // The editor's help has this change only how long they go on, but the game's own makers have it count from
            //  the first.
            harder = resistanceTo(
              governmentOf(player, game).government,
              governmentOf(loser, game).government
            );

          theirs.setCitizens(size(city) - others);

          // A city that came over of its own accord has nobody to resist, nor has one taken from or by barbarians.
          if (isRevolt(cause) || isBarbarian(player) || isBarbarian(loser)) {
            theirs.setCitizens(0);

            return;
          }

          theirs.setResisting(
            Array.from({ length: theirs.citizens() }).filter(
              () => game.rng() * 100 < first + harder
            ).length
          );

          if (theirs.resisting() > 0) {
            game.engine.emit('city:resistance', city, theirs.resisting());
          }
        }
      )
    ),
    new Transferred(
      'civ3-culture:city/transferred/culture',
      new High(),
      new Effect((city: City, player: Player, loser: Player): void => {
        handOver(city, player, loser);
        game
          .extension(foreigners)
          .forPlayer(city, loser)
          .setCitizens(size(city));
        drawBorders(game);
        tellOfTiles(game, city);
      })
    ),
    // Of a city's people, those who resist die first.
    new Shrink(
      'civ3-culture:city/shrink/foreigners',
      new Effect((cityGrowth: CityGrowth): void => {
        const people = game.extension(foreigners).getByCity(cityGrowth.city()),
          total = people.reduce((sum, entry) => sum + entry.citizens(), 0),
          resisting = people.find((entry) => entry.resisting() > 0),
          one =
            resisting ??
            (total > cityGrowth.size()
              ? people.find((entry) => entry.citizens() > 0)
              : undefined);

        if (one === undefined) {
          return;
        }

        one.setResisting(one.resisting() - 1);
        one.setCitizens(one.citizens() - 1);
      })
    ),

    // A city works only what is within its civilization's borders.
    new CanBeWorked(
      'civ3-culture:city/can-be-worked/borders',
      new Effect(
        (tile: Tile, city: City): boolean =>
          tile === city.tile() || owners.ownerOf(tile) === city.player()
      )
    ),
    new CanFoundCity(
      'civ3-culture:city/can-found-city/borders',
      new Effect((tile: Tile, player: Player): boolean => {
        const holder = owners.ownerOf(tile);

        return holder === null || holder === player;
      })
    ),
    // A worker left to itself keeps to its own land, but for its roads.
    new TerrainWorkSite(
      'civ3-culture:unit/terrain-work-site/borders',
      new Effect((tile: Tile, player: Player, job: string): boolean => {
        const holder = owners.ownerOf(tile);

        return (
          holder === player ||
          (holder === null && (job === 'road' || job === 'railroad'))
        );
      })
    ),
  ];
};

export default getRules;
