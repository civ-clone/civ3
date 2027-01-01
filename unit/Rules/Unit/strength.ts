import { Air, Land, Naval } from '../../Types';
import { Attack, Defence } from '@civ-clone/core-unit/Yields';
import resisting from '../../../culture/lib/resisting';
import {
  BuildingsGame,
  activeBuildings,
  allBuildings,
  playerBuildings,
} from '../../../city-improvement/lib/buildings';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Fortified } from '../../UnitImprovements';
import { Barricade, Fortress } from '../../../world/TileImprovements';
import { Game } from '@civ-clone/core-game';
import { RADAR, hasRadar } from '../../../structures/lib/structures';
import { RadarTower } from '../../../structures/Structures';
import Strength from '@civ-clone/core-unit/Rules/Strength';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import hasRiver from '../../../world/lib/river';
import { terrainEntry, terrainTable } from '../../../world/terrainTable';

export type StrengthGame = BuildingsGame &
  Pick<
    Game,
    | 'cityGrowth'
    | 'extension'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'unitImprovements'
  >;

/** What a fortified unit, one in a Fortress and one attacked over a river add to their defence, in percent. */
export const FORTIFIED = 25;
export const FORTRESS = 50;
/** What a Barricade adds instead of its Fortress. */
export const BARRICADE = 100;
export const RIVER = 25;

/** The largest a town grows, and a city, before it is a city and a metropolis. */
export const TOWN_SIZE = 6;
export const CITY_SIZE = 12;

/** What a city and a metropolis add to the defence of the land units in them, in percent. A town adds nothing. */
export const CITY = 50;
export const METROPOLIS = 100;

/** Each terrain that helps its defender, with what the defence is multiplied by there. */
export const terrainDefence: [typeof Terrain, number][] = terrainTable
  .filter(({ defence }) => defence > 0)
  .map(({ terrain, defence }) => [terrain, 1 + defence / 100]);

/**
 * What adds to `defender`'s defence where it stands, each in percent under the name of what gives it. They are added
 *  together, never multiplied. A river counts when the attack comes from a tile without one, as rivers here run over
 *  tiles and not between them. With no `attacker`, for showing what the unit has, neither it nor what only stops ships
 *  counts.
 */
export const defenceBonuses = (
  defender: Unit,
  attacker: Unit | null,
  game: StrengthGame
): [name: string, percent: number][] => {
  const tile: Tile = defender.tile();

  if (defender instanceof Air) {
    return [];
  }

  const radar: [string, number][] = hasRadar(defender.player(), tile, game)
    ? [[RadarTower.name, RADAR]]
    : [];

  if (defender instanceof Naval) {
    // At sea, what its terrain gives; in port, nothing.
    const percent = terrainEntry(tile.terrain())?.defence ?? 0;

    return tile.isWater() && percent > 0
      ? [[tile.terrain().constructor.name, percent], ...radar]
      : radar;
  }

  const bonuses: [string, number][] = [
      ...radar,
      [
        tile.terrain().constructor.name,
        terrainEntry(tile.terrain())?.defence ?? 0,
      ],
    ],
    city = game.cities.getByTile(tile);

  if (city !== null) {
    const size = game.cityGrowth.getByCity(city).size();

    bonuses.push(
      // Streets full of people who resist are no help.
      resisting(city, game) > 0
        ? ['City', 0]
        : size > CITY_SIZE
        ? ['Metropolis', METROPOLIS]
        : ['City', size > TOWN_SIZE ? CITY : 0],
      ...activeBuildings(city, game)
        .filter(
          ({ entry }) =>
            (!entry.townOnly || size <= TOWN_SIZE) &&
            (!entry.againstShips || attacker instanceof Naval)
        )
        .map(({ entry }): [string, number] => [
          entry.building.name,
          entry.defencePercent ?? 0,
        ])
    );
  } else {
    const works = game.tileImprovements.getByTile(tile);

    if (works.some((improvement) => improvement instanceof Barricade)) {
      bonuses.push([Barricade.name, BARRICADE]);
    } else if (works.some((improvement) => improvement instanceof Fortress)) {
      bonuses.push([Fortress.name, FORTRESS]);
    }
  }

  if (
    game.unitImprovements
      .getByUnit(defender)
      .some((improvement) => improvement instanceof Fortified)
  ) {
    bonuses.push([Fortified.name, FORTIFIED]);
  }

  if (
    attacker !== null &&
    hasRiver(tile, game.terrainFeatures) &&
    !hasRiver(attacker.tile(), game.terrainFeatures)
  ) {
    bonuses.push(['River', RIVER]);
  }

  return bonuses.filter(([, percent]) => percent > 0);
};

export const getRules = (game: StrengthGame): Strength[] => [
  // One Wonder doubles its civilization's units against the barbarians, attacked or attacking.
  new Strength(
    'civ3-unit:unit/strength/against-barbarians',
    new Criterion(
      (attacker: Unit, defender: Unit): boolean =>
        isBarbarian(attacker.player()) !== isBarbarian(defender.player())
    ),
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void => {
        // By what the unit has of its own, as every bonus is added to that and none to another.
        const [player, strength, own] = isBarbarian(attacker.player())
          ? [defender.player(), defence, defender.defence()]
          : [attacker.player(), attack, attacker.attack()];

        playerBuildings(player, game)
          .filter(({ entry }) => entry.doubleAgainstBarbarians)
          .slice(0, 1)
          .forEach(({ entry }) =>
            strength.add(own.value(), entry.building.name)
          );
      }
    )
  ),
  new Strength(
    'civ3-unit:unit/strength/radar',
    new Criterion((attacker: Unit): boolean =>
      hasRadar(attacker.player(), attacker.tile(), game)
    ),
    new Effect((attacker: Unit, defender: Unit, attack: Attack): void =>
      attack.add((attacker.attack().value() * RADAR) / 100, RadarTower.name)
    )
  ),
  new Strength(
    'civ3-unit:unit/strength/defence-bonuses',
    new Effect(
      (
        attacker: Unit,
        defender: Unit,
        attack: Attack,
        defence: Defence
      ): void => {
        const own = defender.defence().value();

        defenceBonuses(defender, attacker, game).forEach(([name, percent]) =>
          defence.add((own * percent) / 100, name)
        );
      }
    ),
    new Description(
      ...allBuildings
        .filter(({ defencePercent }) => defencePercent !== undefined)
        .map(({ building, defencePercent, townOnly, againstShips }) => ({
          type: 'defence_multiplier',
          subject: building,
          value: 1 + defencePercent! / 100,
          ...(townOnly ? { where: 'town' } : {}),
          ...(againstShips ? { against: [Naval] } : {}),
        })),
      {
        type: 'square_defence_multiplier',
        subject: Fortress,
        value: 1 + FORTRESS / 100,
        unit: Land,
        // Beside being fortified, rather than in place of it.
        beside: 'fortified',
      },
      {
        type: 'square_defence_multiplier',
        subject: Barricade,
        value: 1 + BARRICADE / 100,
        unit: Land,
        beside: 'fortified',
      },
      ...terrainDefence.map(([subject, value]) => ({
        type: 'defence_bonus',
        subject,
        value,
      }))
    )
  ),
];

export default getRules;
