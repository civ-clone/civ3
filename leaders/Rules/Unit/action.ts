import {
  FinishBuild,
  FormArmy,
  JoinArmy,
  StartAgeOfScience,
} from '../../Actions';
import { MilitaryLeader, ScientificLeader } from '../../../unit/Units';
import { armyFor, mayHaveAnother } from '../../../unit/lib/army';
import { Action } from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { agesOfScience } from '../../AgeOfScience';
import { isBuying } from '@civ-clone/base-treasury/lib/buy';

/** What the great leaders can do, each once, in a city of their own; and joining an army. */
export const getRules = (game: Game): Action[] => {
  const here = new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean => to === from
    ),
    ownCity = (unit: Unit): City | null => {
      const city = game.cities.getByTile(unit.tile());

      return city?.player() === unit.player() ? city : null;
    },
    inOwnCity = new Criterion((unit: Unit): boolean => ownCity(unit) !== null),
    isMilitary = new Criterion(
      (unit: Unit): boolean => unit instanceof MilitaryLeader
    ),
    isScientific = new Criterion(
      (unit: Unit): boolean => unit instanceof ScientificLeader
    ),
    isLeader = new Criterion(
      (unit: Unit): boolean =>
        unit instanceof MilitaryLeader || unit instanceof ScientificLeader
    );

  return [
    new Action(
      'civ3-leaders:unit/action/form-army',
      isMilitary,
      here,
      inOwnCity,
      new Criterion((unit: Unit): boolean =>
        mayHaveAnother(unit.player(), game)
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new FormArmy(from, to, unit, ownCity(unit)!, game.rules)
      )
    ),
    new Action(
      'civ3-leaders:unit/action/finish-build',
      isLeader,
      here,
      inOwnCity,
      new Criterion((unit: Unit): boolean => {
        const cityBuild = game.cityBuilds.getByCity(ownCity(unit)!);

        return (
          cityBuild.building() !== null &&
          Number.isFinite(cityBuild.remaining()) &&
          cityBuild.remaining() > 0 &&
          // A Great Wonder only for a scientific one.
          (unit instanceof ScientificLeader || !isBuying(cityBuild, Wonder))
        );
      }),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new FinishBuild(
            from,
            to,
            unit,
            game.cityBuilds.getByCity(ownCity(unit)!),
            game.rules
          )
      )
    ),
    new Action(
      'civ3-leaders:unit/action/start-age-of-science',
      isScientific,
      here,
      inOwnCity,
      new Criterion(
        (unit: Unit): boolean =>
          game.extension(agesOfScience).getByPlayer(unit.player()) === null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new StartAgeOfScience(from, to, unit, game)
      )
    ),
    new Action(
      'civ3-leaders:unit/action/join-army',
      here,
      new Criterion(
        (unit: Unit, to: Tile): boolean => armyFor(unit, to, game) !== null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
          new JoinArmy(from, to, unit, armyFor(unit, to, game)!, game)
      )
    ),
  ];
};

export default getRules;
