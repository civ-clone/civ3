// What a computer player at war builds beyond those who attack and defend: guns to hold the cities near the enemy's,
//  bombers and fighters. How many, and how much they're wanted, is ours. What each is for is the original's (`jobs`).
import ArmySize from '@civ-clone/base-leader-personality/Rules/Player/ArmySize';
import { product } from '@civ-clone/base-leader-personality/lib/combine';
import UnitsWanted, {
  UnitOffer,
  UnitWanted,
} from '@civ-clone/base-strategy-ai/Rules/UnitsWanted';
import { enemyCities, nearest } from '../../lib/front';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { GUNS_A_CITY, NEAR_THE_FRONT } from '../../Strategies/Guns';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { NavalSuperiorityRole } from '@civ-clone/base-unit-role/Roles';
import Unit from '@civ-clone/core-unit/Unit';
import {
  UnitEntry,
  UnitJob,
  unitEntry,
  unitTable,
} from '../../../unit/unitTable';
import UnitRoles, { unitRole } from '@civ-clone/base-unit-role/Rules/UnitRoles';

/** How much each is wanted by a player with none, where an attacker is worth 4 and a defender for another city 3. */
export const GUN_NEED = 2;
export const BOMBER_NEED = 2;
export const FIGHTER_NEED = 1.5;

/** How many cities have a bomber between them, and a fighter, and how many bombers are enough. */
export const CITIES_A_BOMBER = 3;
export const CITIES_A_FIGHTER = 5;
export const MOST_BOMBERS = 8;

/** The most turns a city spends on a gun, and on an aircraft, which costs more. */
export const TURNS_ON_A_GUN = 10;
export const TURNS_ON_AN_AIRCRAFT = 20;

/** The least a ship attacks with to be built to fight: a Curragh is listed as one that does, for want of anything else to be. */
export const FIGHTING_SHIP = 2;

const firepower = ({ bombard }: UnitEntry): number =>
    bombard === undefined
      ? 0
      : bombard.strength * bombard.rate * Math.max(1, bombard.range),
  isFor = (Type: unknown, job: UnitJob): boolean =>
    typeof Type === 'function' &&
    (unitEntry(Type as typeof Unit)?.jobs?.includes(job) ?? false);

/** How many of `player`'s units are for `job`, with those their cities are building. */
const countOf = (player: Player, job: UnitJob, game: Game): number =>
  game.units
    .getByPlayer(player)
    .filter((unit) => !unit.destroyed() && isFor(unit.constructor, job))
    .length +
  game.cities
    .getByPlayer(player)
    .filter((city) =>
      isFor(game.cityBuilds.getByCity(city).building()?.item(), job)
    ).length;

interface Arm {
  id: string;
  job: UnitJob;
  need: number;
  turns: number;
  /** How good one is at it. */
  rate: (entry: UnitEntry) => number;
  /** How many `player` wants, with the enemy's cities at `theirs`. */
  wanted: (player: Player, theirs: Tile[], game: Game) => number;
}

const arms: Arm[] = [
  {
    id: 'guns',
    job: 'artillery',
    need: GUN_NEED,
    turns: TURNS_ON_A_GUN,
    rate: firepower,
    wanted: (player, theirs, game) =>
      GUNS_A_CITY *
      game.cities
        .getByPlayer(player)
        .filter(
          (city) =>
            !city.destroyed() && nearest(city.tile(), theirs) <= NEAR_THE_FRONT
        ).length,
  },
  {
    id: 'bombers',
    job: 'bombing',
    need: BOMBER_NEED,
    turns: TURNS_ON_AN_AIRCRAFT,
    rate: firepower,
    wanted: (player, theirs, game) =>
      Math.min(
        MOST_BOMBERS,
        Math.ceil(game.cities.getByPlayer(player).length / CITIES_A_BOMBER)
      ),
  },
  {
    id: 'fighters',
    job: 'airSuperiority',
    need: FIGHTER_NEED,
    turns: TURNS_ON_AN_AIRCRAFT,
    rate: ({ attack, defence }) => attack + defence,
    wanted: (player, theirs, game) =>
      Math.ceil(game.cities.getByPlayer(player).length / CITIES_A_FIGHTER),
  },
];

export const getRules = (game: Game): (UnitsWanted | UnitRoles)[] => [
  ...arms.map(
    ({ id, job, need, turns, rate, wanted }) =>
      new UnitsWanted(
        `civ3-computer-player:city/units-wanted/${id}`,
        new Effect(
          (city: City, offers: readonly UnitOffer[]): UnitWanted | null => {
            const [best] = offers
              .filter((offer) => offer.turns <= turns && isFor(offer.unit, job))
              .map((offer): [UnitOffer, number] => [
                offer,
                rate(unitEntry(offer.unit)!),
              ])
              .sort(
                ([a, rateA], [b, rateB]) => rateB - rateA || a.cost - b.cost
              );

            if (best === undefined) {
              return null;
            }

            const player = city.player(),
              theirs = enemyCities(player, game);

            return theirs.length === 0
              ? null
              : {
                  unit: best[0].unit,
                  need,
                  have: countOf(player, job, game),
                  // More for a leader who keeps a large army, and fewer for one who keeps a small one.
                  wanted: Math.round(
                    wanted(player, theirs, game) *
                      product(game.rules, ArmySize, player, null)
                  ),
                };
          }
        )
      )
  ),
  // The shared computer players build and sail whatever is for war at sea by its role.
  ...unitTable
    .filter(
      ({ attack, jobs }) => jobs?.includes('warship') && attack >= FIGHTING_SHIP
    )
    .map(({ unit }) =>
      unitRole('civ3-computer-player:unit/role', unit, NavalSuperiorityRole)
    ),
];

export default getRules;
