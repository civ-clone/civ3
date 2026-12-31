import {
  Scout,
  Settlers,
  Spearman,
  Warrior,
  Workers,
} from '../../../unit/Units';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { civilizationEntry } from '../../../civilization/civilizationTable';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import isHuman from '../../../difficulty/isHuman';
import { levelNumbers } from '../../../difficulty/level';
import spawnUnits from '@civ-clone/base-player/lib/spawnUnits';

export type SpawnGame = Pick<
  Game,
  'clients' | 'difficulty' | 'playerResearch' | 'rules'
>;

/**
 * What a civilization starts with: Settlers, Workers and, if it is expansionist, a Scout. The computer players have more
 *  on the harder levels.
 */
export const startingUnits = (
  player: Player,
  { clients, difficulty }: Pick<SpawnGame, 'clients' | 'difficulty'>
): (typeof Unit)[] => {
  const {
      startingAttackers,
      startingDefenders,
      startingSettlers,
      startingWorkers,
    } = levelNumbers(difficulty),
    units: [typeof Unit, number][] = isHuman(player, clients)
      ? []
      : [
          [Settlers, startingSettlers],
          [Workers, startingWorkers],
          [Spearman, startingDefenders],
          [Warrior, startingAttackers],
        ];

  return [
    Settlers,
    Workers,
    ...(hasCivilizationTrait(player, 'expansionist') ? [Scout] : []),
    ...units.flatMap(([UnitType, count]): (typeof Unit)[] =>
      new Array(count).fill(UnitType)
    ),
  ];
};

export const getRules = (game: SpawnGame): Spawn[] => [
  new Spawn(
    'civ3-player:player/spawn/starting-units',
    new Effect((player: Player, tile: Tile): void => {
      spawnUnits(player, tile, startingUnits(player, game), game.rules);
    })
  ),

  // What its civilization knows from the start.
  new Spawn(
    'civ3-player:player/spawn/starting-advances',
    new Effect((player: Player): void => {
      const research = game.playerResearch.getByPlayer(player);

      (
        civilizationEntry(
          player.civilization()?.constructor as typeof Civilization
        )?.advances ?? []
      ).forEach((advance) => research.addAdvance(advance, { starting: true }));
    })
  ),
];

export default getRules;
