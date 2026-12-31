import BuildingEntry from '../../../city-improvement/BuildingEntry';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import { PendingEffect } from '@civ-clone/core-pending-effect';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { cityHas } from '../../../city/lib/deriveBuildRules';
import { playerHas } from '../../../city-improvement/lib/buildings';

/** Kept in the save for each Wonder that makes units: the turn it last did. */
export const MADE_UNIT = 'civ3-wonder:made-unit';

/** The most Wall Street earns in a turn. */
export const MOST_INTEREST = 50;

/** What the Wonders in `table` do each turn: make units, and earn on the treasury. */
export const getRules = (table: BuildingEntry[], game: Game): TurnStart[] => {
  game.pendingEffects.handler(MADE_UNIT, (): void => {});

  const has = cityHas(game);

  const lastMade = (wonder: CityImprovement): PendingEffect => {
    const known = game.pendingEffects
      .getByTarget(wonder)
      .find((effect: PendingEffect) => effect.handler() === MADE_UNIT);

    if (known !== undefined) {
      return known;
    }

    const effect = new PendingEffect(MADE_UNIT, wonder, {
      turn: String(game.turn.value()),
    });

    game.pendingEffects.register(effect);

    return effect;
  };

  return [
    ...table
      .filter(({ makes }) => makes !== undefined)
      .map((entry) => {
        const [UnitType, turns] = entry.makes!;

        return new TurnStart(
          `civ3-wonder:player/turn-start/makes-units/${entry.building.name}`,
          new Effect((player: Player): void => {
            const wonder = playerHas(player, entry, game);

            if (wonder === null) {
              return;
            }

            const made = lastMade(wonder),
              turn = game.turn.value();

            if (turn - Number(made.data().turn) < turns) {
              return;
            }

            const city: City = wonder.city();

            made.setData({ turn: String(turn) });

            // What the Wonder needed to be built, it needs to make them: without it this one is missed.
            if (
              !(entry.resources ?? []).every((resource) =>
                has(city, resource, 'city')
              )
            ) {
              return;
            }

            new UnitType(city, player, city.tile(), game.rules);
          }),
          new Description({
            type: 'makes_unit',
            subject: entry.building,
            unit: UnitType,
            value: turns,
          })
        );
      }),

    ...table
      .filter(({ treasuryPercent }) => treasuryPercent !== undefined)
      .map(
        (entry) =>
          new TurnStart(
            `civ3-wonder:player/turn-start/interest/${entry.building.name}`,
            new Effect((player: Player): void => {
              if (playerHas(player, entry, game) === null) {
                return;
              }

              const treasury = game.playerTreasuries.getByPlayerAndType(
                player,
                Gold
              );

              treasury.add(
                Math.min(
                  MOST_INTEREST,
                  Math.floor((treasury.value() * entry.treasuryPercent!) / 100)
                )
              );
            }),
            new Description({
              type: 'treasury_percent',
              subject: entry.building,
              yield: Gold,
              value: entry.treasuryPercent! / 100,
            })
          )
      ),
  ];
};

export default getRules;
