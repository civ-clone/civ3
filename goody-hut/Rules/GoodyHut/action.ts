import {
  AbandonedVillage,
  Advance,
  Barbarians,
  City,
  Gold,
  Nomads,
  RegionMap,
  Unit,
} from '../../Outcomes';
import { VILLAGE_GOLD, Village } from '../../villageTable';
import {
  advanceToLearn,
  noCityWithin,
} from '@civ-clone/base-goody-hut/lib/outcomes';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import CanFoundCity from '@civ-clone/core-city/Rules/CanFoundCity';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import PlayerUnit from '@civ-clone/core-unit/Unit';
import { Settlers } from '../../../unit/Units';
import { contenders } from '../../../game-end/lib/victory';
import { eraIndex } from '../../../science/lib/era';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import opensVillages from '../../lib/opensVillages';
import { resourceEntry } from '../../../resources/resourceTable';
import { unitEntry } from '../../../unit/unitTable';
import { terrainEntry } from '../../../world/terrainTable';

/** Each thing a village can hold, by the class of what happens. */
export const villages = new Map<Function, Village>([
  [AbandonedVillage, 'abandoned'],
  [Advance, 'advance'],
  [Barbarians, 'barbarians'],
  [City, 'city'],
  [Gold, 'gold'],
  [Nomads, 'settlers'],
  [RegionMap, 'map'],
  [Unit, 'warrior'],
]);

/** What a village can hold for the unit that reaches it. How likely each is comes after (`discovered`). */
export const getRules = (game: Game): Action[] => {
  const offer = (
      village: Village,
      action: (goodyHut: GoodyHut, unit: PlayerUnit) => GoodyHutAction,
      when: (goodyHut: GoodyHut, unit: PlayerUnit) => boolean = () => true
    ): Action =>
      new Action(
        `civ3-goody-hut:goody-hut/action/${village}`,
        new Criterion((goodyHut: GoodyHut, unit: PlayerUnit) =>
          opensVillages(unit)
        ),
        new Criterion(when),
        new Effect(action)
      ),
    citiesOf = (unit: PlayerUnit) => game.cities.getByPlayer(unit.player());

  return [
    offer('abandoned', (hut, unit) => new AbandonedVillage(hut, unit)),
    offer('map', (hut, unit) => new RegionMap(hut, unit, game.playerWorlds)),
    offer(
      'gold',
      (hut, unit) => new Gold(hut, unit, game.playerTreasuries, VILLAGE_GOLD),
      (hut) =>
        !game.terrainFeatures
          .getByTerrain(hut.tile().terrain())
          .some((feature) => resourceEntry(feature) !== null)
    ),
    offer(
      'advance',
      (hut, unit) => new Advance(hut, unit, game.playerResearch, game.rng),
      (hut, unit) =>
        eraIndex(game.playerResearch.getByPlayer(unit.player())) === 0 &&
        advanceToLearn(game.playerResearch)(hut, unit)
    ),
    offer(
      'city',
      (hut, unit) => new City(hut, unit, game.cities, game.rules),
      (hut, unit) =>
        terrainEntry(hut.tile().terrain())?.city === true &&
        noCityWithin(1, game.cities)(hut) &&
        game.rules
          .process(CanFoundCity, hut.tile(), unit.player())
          .every((allowed) => allowed)
    ),
    offer(
      'settlers',
      (hut, unit) => new Nomads(hut, unit, Settlers, game.rules),
      (hut, unit) => {
        const cities = citiesOf(unit),
          rivals = contenders(game);

        return (
          cities.length <
            game.cities.filter(
              (city) => !city.destroyed() && rivals.includes(city.player())
            ).length /
              Math.max(1, rivals.length) &&
          !game.units
            .getByPlayer(unit.player())
            .some((other) => other instanceof Settlers) &&
          !cities.some(
            (city) =>
              game.cityBuilds.getByCity(city).building()?.item() === Settlers
          )
        );
      }
    ),
    offer('warrior', (hut, unit) => new Unit(hut, unit, game.rng, game.rules)),
    offer(
      'barbarians',
      (hut, unit) => new Barbarians(hut, unit, game.rules),
      (hut, unit) =>
        !hasCivilizationTrait(unit.player(), 'expansionist') &&
        citiesOf(unit).length > 0 &&
        // Nor for those with nobody to fight them, or for a scout.
        game.units
          .getByPlayer(unit.player())
          .some((other) => other.attack().value() > 0) &&
        !unitEntry(unit)?.abilities?.includes('allTerrainAsRoad') &&
        noCityWithin(1, game.cities)(hut)
    ),
  ];
};

export default getRules;
