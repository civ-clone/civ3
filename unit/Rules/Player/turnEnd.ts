import { Ocean, Sea } from '../../../world/Terrains';
import {
  BuildingsGame,
  playerBuildings,
} from '../../../city-improvement/lib/buildings';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import LostAtSea from '@civ-clone/core-unit-transport/Rules/LostAtSea';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TurnEnd from '@civ-clone/core-player/Rules/TurnEnd';
import Unit from '@civ-clone/core-unit/Unit';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import { unitEntry } from '../../unitTable';

/** How likely a ship is to sink where it isn't safe, each turn it ends there, and one of a Seafaring civilization's. */
export const SINKS = 1 / 2,
  SEAFARING_SINKS = 1 / 4;

/** Whether `unit` could sink on `tile`, where it is unless another is given: the sea is safe for all the ships of a civilization that has `safeAtSea`. */
export const mightSink = (
  unit: Unit,
  safeAtSea: boolean,
  tile: Tile = unit.tile()
): boolean => {
  const terrain = tile.terrain(),
    abilities = unitEntry(unit)?.abilities ?? [];

  return (
    (terrain instanceof Sea &&
      !safeAtSea &&
      abilities.includes('sinksInSea')) ||
    (terrain instanceof Ocean && abilities.includes('sinksInOcean'))
  );
};

export const getRules = (
  game: BuildingsGame & Pick<Game, 'rng' | 'rules' | 'units'>
): TurnEnd[] => [
  new TurnEnd(
    'civ3-unit:player/turn-end/lost-at-sea',
    new Effect((player: Player): void => {
      const safeAtSea = playerBuildings(player, game).some(
          ({ entry }) => entry.safeAtSea
        ),
        chance = hasCivilizationTrait(player, 'seafaring')
          ? SEAFARING_SINKS
          : SINKS;

      [...game.units.getByPlayer(player)].forEach((unit: Unit): void => {
        if (
          !unit.destroyed() &&
          mightSink(unit, safeAtSea) &&
          game.rng() < chance
        ) {
          game.rules.process(LostAtSea, unit as unknown as ITransport);
        }
      });
    })
  ),
];

export default getRules;
