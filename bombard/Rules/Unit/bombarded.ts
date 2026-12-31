import Bombarded from '../Bombarded';
import Bombard from '../../Bombard';
import { CruiseMissile } from '../../../unit/Units';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Struck from '../Struck';
import Tile from '@civ-clone/core-world/Tile';
import { freeShots } from '../../lib/freeShots';
import { zoneShots } from '../../../unit/Rules/Unit/zoneShots';
import Unit from '@civ-clone/core-unit/Unit';
import { attacks } from '../../../unit/lib/battles';
import getsThrough, { interceptions } from '../../lib/airDefence';
import { lifts } from '../../../airborne/lib/drops';
import { isAircraft } from '../../lib/aircraft';
import strike from '../../lib/strike';

export const getRules = (game: Game): (Bombarded | Destroyed)[] => [
  new Bombarded(
    'civ3-bombard:unit/bombarded/strike',
    new Effect((unit: Unit, tile: Tile, action: Bombard): void => {
      const from = unit.tile();

      attacks.add(unit, game);

      const struck =
        isAircraft(unit) && !getsThrough(unit, tile, action, game)
          ? null
          : strike(unit, tile, action, game);

      if (struck !== null && struck.length > 0) {
        game.rules.process(Struck, unit, struck);
      }

      game.engine.emit('unit:bombarded', unit, from, tile, struck);
    })
  ),
  // A missile is fired once.
  new Bombarded(
    'civ3-bombard:unit/bombarded/spend-missile',
    new Low(),
    new Criterion((unit: Unit): boolean => unit instanceof CruiseMissile),
    new Effect((unit: Unit): void => unit.destroy(null))
  ),
  new Destroyed(
    'civ3-bombard:unit/destroyed/forget-shots',
    new Effect((unit: Unit): void =>
      [freeShots, interceptions, lifts, zoneShots].forEach((shots) =>
        shots.forget(unit, game)
      )
    )
  ),
];

export default getRules;
