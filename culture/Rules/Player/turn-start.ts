import { FlipsGame, chanceOfFlip, garrisonOf } from '../../lib/flips';
import { empireCulture, standingOf } from '../../lib/standing';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import Foreigners, { foreigners } from '../../Foreigners';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import { Revolt } from '@civ-clone/base-territory/Revolt';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { resistanceTo } from '../../../government/lib/relations';
import governmentOf from '../../../government/lib/governmentOf';
import { canGainCity } from '@civ-clone/core-city/lib/canGainCity';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

export type TurnStartGame = FlipsGame &
  Pick<
    Game,
    'cityGrowth' | 'engine' | 'playerGovernments' | 'rng' | 'rules' | 'turn'
  >;

/** Each turn: some who resist give up, some foreigners take their city's nationality, and a city may go over to a rival. */
export const getRules = (game: TurnStartGame): TurnStart[] => {
  const people = game.extension(foreigners),
    calm = (city: City): void => {
      const resisting = people
        .getByCity(city)
        .filter((entry) => entry.resisting() > 0);

      if (resisting.length === 0) {
        return;
      }

      let tries = garrisonOf(city, game).length;

      resisting.forEach((entry) => {
        const [, continued] = standingOf(
            empireCulture(city.player(), game),
            empireCulture(entry.player(), game)
          ).resistance,
          harder = resistanceTo(
            governmentOf(city.player(), game).government,
            governmentOf(entry.player(), game).government
          ),
          tried = Math.min(tries, entry.resisting());

        tries -= tried;

        entry.setResisting(
          entry.resisting() -
            Array.from({ length: tried }).filter(
              () => game.rng() * 100 >= continued + harder
            ).length
        );
      });

      if (resisting.every((entry) => entry.resisting() === 0)) {
        game.engine.emit('city:resistance-ended', city);
      }
    },
    // Only once the city has been its owner's for longer than it was theirs, or there is no longer a civilization of
    //  theirs.
    settled = (entry: Foreigners): boolean =>
      game.turn.value() - entry.lostOn() > entry.held() ||
      game.cities.getByPlayer(entry.player()).length === 0,
    assimilate = (city: City, percent: number): void =>
      people
        .getByCity(city)
        .filter((entry) => entry.citizens() > entry.resisting())
        .filter(settled)
        .forEach((entry) =>
          entry.setCitizens(
            entry.citizens() -
              Array.from({
                length: entry.citizens() - entry.resisting(),
              }).filter(() => game.rng() * 100 < percent).length
          )
        ),
    revolt = (city: City): void => {
      const rival = game.players
        .filter((player) => player !== city.player() && !isBarbarian(player))
        .find((player) => {
          const chance = chanceOfFlip(city, player, game);

          return (
            chance > 0 &&
            // As a civilization limited to so many cities has no room for more.
            canGainCity(city, player, game.rules) &&
            game.rng() < chance
          );
        });

      if (rival !== undefined) {
        city.capture(rival, new Revolt());
      }
    };

  return [
    new TurnStart(
      'civ3-culture:player/turn-start/people',
      new Low(),
      new Effect((player: Player): void => {
        const { assimilation } = governmentOf(player, game);

        game.cities
          .getByPlayer(player)
          .filter((city) => !city.destroyed())
          .forEach((city) => {
            calm(city);
            assimilate(city, assimilation);

            if (!isBarbarian(player)) {
              revolt(city);
            }
          });
      })
    ),
  ];
};

export default getRules;
