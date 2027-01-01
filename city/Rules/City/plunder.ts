import Criterion from '@civ-clone/core-rule/Criterion';
import { isRevolt } from '@civ-clone/base-territory/Revolt';
import {
  CityGrowthRegistry,
  instance as cityGrowthRegistryInstance,
} from '@civ-clone/core-city-growth/CityGrowthRegistry';
import {
  CityRegistry,
  instance as cityRegistryInstance,
} from '@civ-clone/core-city/CityRegistry';
import {
  Engine,
  instance as engineInstance,
} from '@civ-clone/core-engine/Engine';
import {
  PlayerTreasuryRegistry,
  instance as playerTreasuryRegistryInstance,
} from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Gold } from '@civ-clone/library-city/Yields';
import High from '@civ-clone/core-rule/Priorities/High';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

export const PLUNDER_RULE = 'civ3-city:city/captured/plunder';

export const plunderShare = (
  size: number,
  gold: number,
  citizens: number
): number =>
  Math.trunc(32000 / size) > gold
    ? Math.trunc((gold * size) / (citizens + 1))
    : Math.trunc(gold / (citizens + 1)) * size;

export interface PlunderDependencies {
  cityGrowthRegistry?: CityGrowthRegistry;
  cityRegistry?: CityRegistry;
  engine?: Engine;
  playerTreasuryRegistry?: PlayerTreasuryRegistry;
}

export const getRules = ({
  cityGrowthRegistry = cityGrowthRegistryInstance,
  cityRegistry = cityRegistryInstance,
  engine = engineInstance,
  playerTreasuryRegistry = playerTreasuryRegistryInstance,
}: PlunderDependencies = {}): Captured[] => {
  const goldOf = (player: Player): PlayerTreasury | null =>
      playerTreasuryRegistry
        .getByPlayer(player)
        .find((treasury: PlayerTreasury) => treasury.yield() === Gold) ?? null,
    sizeOf = (city: City): number => cityGrowthRegistry.getByCity(city).size();

  return [
    new Captured(
      PLUNDER_RULE,
      new High(),
      // A city that goes over of its own accord leaves its old owner's gold alone.
      new Criterion(
        (city: City, captor: Player, loser: Player, cause: unknown): boolean =>
          !isRevolt(cause)
      ),
      new Effect(
        (city: City, captor: Player, loser: Player, cause: unknown): void => {
          const loserGold = goldOf(loser);

          if (loserGold === null) {
            return;
          }

          const gold = loserGold.value(),
            citizens = cityRegistry
              .getByPlayer(loser)
              .filter((other: City): boolean => other !== city)
              .reduce(
                (total: number, other: City): number => total + sizeOf(other),
                sizeOf(city)
              ),
            amount = Math.min(
              Math.max(plunderShare(sizeOf(city), gold, citizens), 0),
              gold
            );

          if (amount <= 0) {
            return;
          }

          loserGold.subtract(amount);

          if (!isBarbarian(captor)) {
            goldOf(captor)?.add(amount);
          }

          engine.emit('city:plundered', city, captor, loser, amount, cause);
        }
      )
    ),
  ];
};

export default getRules;
