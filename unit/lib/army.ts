import ArmyMembers, { Member, armyMembers } from '../ArmyMembers';
import { allBuildings, playerHas } from '../../city-improvement/lib/buildings';
import { ArmyUnit } from '../Units';
import { Game } from '@civ-clone/core-game';
import { Land } from '../Types';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { rankHitPoints, rankOf } from './rank';
import { unitEntry } from '../unitTable';

/** How many an army holds, and with the Wonder that makes them larger. */
export const ARMY_SIZE = 3;
export const LARGER_ARMY_SIZE = 4;

/** How many cities each army takes. */
export const CITIES_AN_ARMY = 4;

/** What an army's members together add to the one that fights: this part of their sum, and with a Military Academy. */
export const TOGETHER = 6;
export const TOGETHER_TRAINED = 4;

const larger = allBuildings.filter(({ largerArmies }) => largerArmies),
  training = allBuildings.filter(({ makesArmies }) => makesArmies);

export type ArmyGame = Pick<
  Game,
  'cityImprovements' | 'extension' | 'playerResearch'
>;

const hasAny = (
  player: Player,
  entries: typeof allBuildings,
  game: ArmyGame
): boolean => entries.some((entry) => playerHas(player, entry, game) !== null);

/** Who is in `army`: nobody, for any other unit. */
export const membersOf = (
  army: Unit,
  game: Pick<Game, 'extension'>
): Member[] =>
  army instanceof ArmyUnit
    ? game.extension(armyMembers).getByArmy(army)?.entries() ?? []
    : [];

export const memberHitPoints = ({ entry, rank }: Member): number =>
  rankHitPoints[rank] + (entry.extraHitPoints ?? 0);

/** How many more `army` has room for. */
export const roomIn = (army: Unit, game: ArmyGame): number =>
  (hasAny(army.player(), larger, game) ? LARGER_ARMY_SIZE : ARMY_SIZE) -
  membersOf(army, game).length;

/**
 * The strength an army fights with: that of the best of its members who has more than a hit point left, and a part of what
 *  all of them have together. Its damage falls on the best first, each down to a last hit point before the next steps in, and
 *  once all of them are there the last goes on fighting.
 */
export const armyStrength = (
  army: Unit,
  kind: 'attack' | 'defence',
  game: ArmyGame
): number => {
  const members = membersOf(army, game).sort(
      (a, b) => b.entry[kind] - a.entry[kind]
    ),
    together = members.reduce((total, { entry }) => total + entry[kind], 0);

  let damage = army.damage();

  const fighting =
    members.find((member) => {
      const spare = memberHitPoints(member) - 1,
        fit = damage < spare;

      damage -= spare;

      return fit;
    }) ?? members[members.length - 1];

  return fighting === undefined
    ? 0
    : fighting.entry[kind] +
        Math.floor(
          together /
            (hasAny(army.player(), training, game)
              ? TOGETHER_TRAINED
              : TOGETHER)
        );
};

export const armiesOf = (
  player: Player,
  { units }: Pick<Game, 'units'>
): Unit[] =>
  units
    .getByPlayer(player)
    .filter((unit: Unit): boolean => unit instanceof ArmyUnit);

/** Whether `player` has the cities for another army. */
export const mayHaveAnother = (
  player: Player,
  game: Pick<Game, 'cities' | 'units'>
): boolean =>
  armiesOf(player, game).length <
  Math.floor(
    game.cities.getByPlayer(player).filter((city) => !city.destroyed()).length /
      CITIES_AN_ARMY
  );

/** Whether `unit` is of a kind that joins armies: what fights on land. */
export const joinsArmies = (unit: Unit): boolean =>
  unit instanceof Land &&
  !(unit instanceof ArmyUnit) &&
  (unitEntry(unit)?.attack ?? 0) > 0;

/** The army of its player's, on `tile`, that `unit` would join. */
export const armyFor = (
  unit: Unit,
  tile: Tile,
  game: ArmyGame & Pick<Game, 'units'>
): Unit | null =>
  joinsArmies(unit)
    ? game.units
        .getByTile(tile)
        .find(
          (other: Unit): boolean =>
            other instanceof ArmyUnit &&
            other.player() === unit.player() &&
            roomIn(other, game) > 0
        ) ?? null
    : null;

/** Makes `unit` a member of `army`, with what damage it has. The army then goes no further this turn than it could. */
export const join = (
  unit: Unit,
  army: Unit,
  game: Pick<Game, 'extension' | 'unitImprovements'>
): void => {
  const registry = game.extension(armyMembers),
    existing = registry.getByArmy(army),
    members = existing ?? new ArmyMembers(army),
    damage = army.damage() + unit.damage(),
    left = Math.min(army.moves().value(), unit.moves().value());

  members.add({ entry: unitEntry(unit)!, rank: rankOf(unit, game) });

  if (existing === null) {
    registry.register(members);
  }

  unit.destroy();
  army.setDamage(damage);
  army.moves().set(left);
};
