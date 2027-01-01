import City from '@civ-clone/core-city/City';
import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Tile from '@civ-clone/core-world/Tile';
import Yield from '@civ-clone/core-yield/Yield';
import { isFightingUnit } from '../../lib/military';
import { isMobilised } from '../../lib/mobilise';
import { makesOneMore } from '../../../world/lib/makesOneMore';

/** What gives a tile the extra shield. */
export const MOBILISATION = 'Mobilisation';

/** In a mobilised civilization's city, while it builds a unit that fights, each tile that makes a shield makes one more. */
export const getRules = (
  game: Pick<Game, 'cityBuilds' | 'extension' | 'playerGovernments'>
): CityTileYield[] => [
  new CityTileYield(
    'civ3-mobilisation:city/tile-yield/fighting-units',
    new High(),
    new Criterion((city: City): boolean => isMobilised(city.player(), game)),
    new Criterion((city: City): boolean => {
      const building = game.cityBuilds.getByCity(city)?.building();

      return building != null && isFightingUnit(building.item());
    }),
    new Effect((city: City, tile: Tile, yields: Yield[]): void =>
      makesOneMore(
        Production,
        MOBILISATION,
        yields,
        game.playerGovernments.getByPlayer(city.player())
      )
    )
  ),
];

export default getRules;
