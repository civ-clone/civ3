import { Airfield } from '../../Structures';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import groundAircraft from '../../lib/groundAircraft';

/** What is based at an Airfield is lost with it. */
export const getRules = (
  game: Pick<Game, 'cities' | 'units'>
): (Pillaged | Removed)[] => {
  const isAirfield = new Criterion(
      (tile: Tile, improvement: TileImprovement): boolean =>
        improvement instanceof Airfield
    ),
    ground = new Effect((tile: Tile, improvement: TileImprovement): void =>
      groundAircraft((improvement as Airfield).player(), tile, game)
    );

  return [
    new Pillaged(
      'civ3-structures:tile-improvement/pillaged/aircraft-lost',
      isAirfield,
      ground
    ),
    new Removed(
      'civ3-structures:tile-improvement/removed/aircraft-lost',
      isAirfield,
      ground
    ),
  ];
};

export default getRules;
