import Action from '@civ-clone/core-unit/Action';
import BarbarianCamp from '../../BarbarianCamp';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '@civ-clone/library-city/Yields';
import { Land } from '../../../unit/Types';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

/** What is found in a camp. */
export const CAMP_GOLD = 25;

export type CampGame = Pick<
  Game,
  'engine' | 'playerTreasuries' | 'rules' | 'tileImprovements'
>;

export const campsOn = (
  tile: Tile,
  { tileImprovements }: Pick<Game, 'tileImprovements'>
): BarbarianCamp[] =>
  tileImprovements
    .getByTile(tile)
    .filter((improvement) => improvement instanceof BarbarianCamp);

/** A civilization's land unit that walks into a camp scatters it, and its player keeps the gold there. */
export const getRules = (game: CampGame): Moved[] => [
  new Moved(
    'civ3-barbarians:unit/moved/scatter-camp',
    new Criterion(
      (unit: Unit, action: Action): boolean =>
        unit instanceof Land &&
        !unit.destroyed() &&
        action.to() === unit.tile() &&
        !isBarbarian(unit.player())
    ),
    new Criterion(
      (unit: Unit): boolean => campsOn(unit.tile(), game).length > 0
    ),
    new Effect((unit: Unit): void => {
      const tile = unit.tile();

      campsOn(tile, game).forEach((camp) =>
        game.rules.process(Removed, tile, camp)
      );

      game.playerTreasuries
        .getByPlayerAndType(unit.player(), Gold)
        .add(CAMP_GOLD);

      game.engine.emit(
        'barbarians:camp-scattered',
        unit.player(),
        tile,
        CAMP_GOLD
      );
    })
  ),
];

export default getRules;
