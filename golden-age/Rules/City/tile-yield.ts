import {
  GOLDEN_AGE,
  goldenAgeApplies,
} from '@civ-clone/base-golden-age/goldenAge';
import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Tile from '@civ-clone/core-world/Tile';
import Trade from '@civ-clone/base-terrain-yield-trade/Trade';
import Yield from '@civ-clone/core-yield/Yield';
import { makesOneMore } from '../../../world/lib/makesOneMore';

/**
 * In a golden age, each tile that makes a shield makes one more, and each that makes commerce the same. What the
 *  government takes comes after, so where it takes one off anything over two, a tile that makes two is no better.
 */
export const getRules = (
  game: Pick<Game, 'pendingEffects' | 'playerGovernments' | 'turn'>
): CityTileYield[] => [
  new CityTileYield(
    'civ3-golden-age:city/tile-yield/golden-age',
    new High(),
    new Criterion((city: City): boolean =>
      goldenAgeApplies(city.player(), game)
    ),
    new Effect((city: City, tile: Tile, yields: Yield[]): void =>
      [Production, Trade].forEach((YieldType) =>
        makesOneMore(
          YieldType,
          GOLDEN_AGE,
          yields,
          game.playerGovernments.getByPlayer(city.player())
        )
      )
    )
  ),
];

export default getRules;
