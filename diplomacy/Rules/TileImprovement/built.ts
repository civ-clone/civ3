import { Fortress, Railroad, Road } from '../../../world/TileImprovements';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import contactMaker, { ContactDependencies } from '../../lib/contact';

export const getRules = (dependencies: ContactDependencies): Built[] => [
  new Built(
    'civ3-diplomacy:tile-improvement/built/contact',
    new Criterion(
      (tile: Tile, improvement: TileImprovement): boolean =>
        improvement instanceof Road ||
        improvement instanceof Railroad ||
        improvement instanceof Fortress
    ),
    new Effect((tile: Tile): void =>
      dependencies.unitRegistry
        .getByTile(tile)
        .forEach(contactMaker(dependencies).lookRound)
    )
  ),
];

export default getRules;
