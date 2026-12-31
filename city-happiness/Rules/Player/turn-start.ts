import {
  CIVIL_DISORDER,
  LEADER_CELEBRATION,
  civilDisorder,
  countDisorder,
  disorderTurns,
  leaderCelebration,
  registerHandlers,
} from '../../lib/cityStatus';
import {
  pendingRevolution,
  revolution,
} from '../../../government/lib/revolution';
import CelebrateLeader from '@civ-clone/core-city-happiness/Rules/CelebrateLeader';
import City from '@civ-clone/core-city/City';
import CivilDisorder from '@civ-clone/core-city-happiness/Rules/CivilDisorder';
import { Democracy } from '../../../government/Governments';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Palace } from '../../../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { SmallWonder } from '../../../wonder/SmallWonders';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { updateCityStatus } from '@civ-clone/base-city-happiness-status/lib/cityStatus';

/** How often, in each turn of disorder, a building is destroyed. */
export const RIOT_ODDS = 1 / 5;

/**
 * How many turns running one city's disorder lasts before it brings a Democracy down. The original says only that it
 *  does if it lasts, so the number is ours.
 */
export const DEMOCRACY_FALLS_AFTER = 3;

export const getRules = (game: Game): TurnStart[] => {
  const {
    cities,
    engine,
    pendingEffects,
    playerGovernments,
    rng,
    rules,
    turn,
  } = game;

  registerHandlers(pendingEffects, engine);

  const riot = (city: City): void => {
      if (rng() >= RIOT_ODDS) {
        return;
      }

      const buildings = game.cityImprovements
        .getByCity(city)
        .filter(
          (building) =>
            !(building instanceof Palace) &&
            !(building instanceof Wonder) &&
            !(building instanceof SmallWonder)
        );

      buildings[Math.floor(rng() * buildings.length)]?.destroy();
    },
    overthrow = (player: Player, city: City): void => {
      const playerGovernment = playerGovernments.getByPlayer(player);

      if (
        !playerGovernment.is(Democracy) ||
        pendingRevolution(playerGovernment, pendingEffects) !== null
      ) {
        return;
      }

      revolution(
        playerGovernment,
        pendingEffects,
        rules,
        turn,
        'civil-disorder'
      );

      engine.emit('player:government:collapsed', player, city);
    };

  return [
    new TurnStart(
      'civ3-city-happiness:player/turn-start/city-status',
      new Low(),
      new Effect((player: Player): void =>
        cities.getByPlayer(player).forEach((city: City): void => {
          // Both rules read the same yields, and working them out isn't cheap.
          const yields = city.yields(),
            inDisorder = rules
              .process(CivilDisorder, city, yields)
              .some((result: boolean): boolean => result),
            celebrates =
              !inDisorder &&
              rules
                .process(CelebrateLeader, city, yields)
                .some((result: boolean): boolean => result),
            disorder = civilDisorder(city, pendingEffects);

          if (inDisorder) {
            engine.emit('city:civil-disorder', city);
            riot(city);

            if (disorder !== null) {
              countDisorder(disorder);
            }

            if (disorderTurns(disorder) >= DEMOCRACY_FALLS_AFTER) {
              overthrow(player, city);
            }
          }

          updateCityStatus(
            CIVIL_DISORDER,
            city,
            inDisorder,
            disorder,
            pendingEffects
          );
          updateCityStatus(
            LEADER_CELEBRATION,
            city,
            celebrates,
            leaderCelebration(city, pendingEffects),
            pendingEffects,
            () => engine.emit('city:leader-celebration', city)
          );
        })
      )
    ),
  ];
};

export default getRules;
