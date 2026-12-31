import Action from '@civ-clone/core-unit/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../../unit/Units';
import { mayBuild, structureTable } from '../../lib/structures';

export const getRules = (game: Game): Action[] =>
  structureTable.map(
    (entry) =>
      new Action(
        `civ3-structures:unit/action/build-${entry.name}`,
        new Criterion((unit: Unit): boolean => unit instanceof Workers),
        new Criterion(
          (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
            to === from
        ),
        new Criterion((unit: Unit): boolean => unit.moves().value() > 0),
        new Criterion((unit: Unit, to: Tile): boolean =>
          mayBuild(entry, unit.player(), to, game)
        ),
        new Effect(
          (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
            new entry.build(from, to, unit, game.rules)
        )
      )
  );

export default getRules;
