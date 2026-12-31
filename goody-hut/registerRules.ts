import { Game, defaultGame } from '@civ-clone/core-game';
import {
  chance,
  distributeHuts,
  noHutWithin,
} from '@civ-clone/base-goody-hut/lib/placement';
import {
  emitHutActionPerformed,
  enterHut,
  onHut,
} from '@civ-clone/base-goody-hut/lib/entering';
import ActionPerformed from '@civ-clone/core-goody-hut/Rules/ActionPerformed';
import Built from '@civ-clone/core-world/Rules/Built';
import Criterion from '@civ-clone/core-rule/Criterion';
import Distribution from '@civ-clone/core-goody-hut/Rules/Distribution';
import Effect from '@civ-clone/core-rule/Effect';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitRule from '@civ-clone/base-goody-hut-unit/Rules/Unit';
import { Warrior } from '../unit/Units';
import goodyHutAction from './Rules/GoodyHut/action';
import goodyHutDiscovered from './Rules/GoodyHut/discovered';
import opensVillages from './lib/opensVillages';
import { randomUnit } from '@civ-clone/base-goody-hut/lib/outcomes';
import { terrainEntry } from '../world/terrainTable';

/** One tile of land in this many has a village, on ground a city could stand on, and none is this near another. */
export const LAND_PER_VILLAGE = 32;
export const BETWEEN_VILLAGES = 2;

export const register = (game: Game): void =>
  game.rules.register(
    ...goodyHutAction(game),
    ...goodyHutDiscovered(game),
    new UnitRule(
      'civ3-goody-hut:goody-hut/unit/warrior',
      new Effect(randomUnit([Warrior], game.rng, game.rules))
    ),
    new ActionPerformed(
      'civ3-goody-hut:goody-hut/action-performed/told',
      new Effect(emitHutActionPerformed(game.engine))
    ),
    new Moved(
      'civ3-goody-hut:unit/moved/village',
      new Criterion(opensVillages),
      new Criterion(onHut(game.goodyHuts)),
      new Effect(enterHut(game.goodyHuts))
    ),
    new Moved(
      'civ3-goody-hut:unit/moved/village-scattered',
      new Criterion((unit: Unit): boolean => !opensVillages(unit)),
      new Criterion(onHut(game.goodyHuts)),
      new Effect((unit: Unit): void =>
        game.goodyHuts.unregister(game.goodyHuts.getByTile(unit.tile())!)
      )
    ),
    new Distribution(
      'civ3-goody-hut:goody-hut/distribution/ground',
      new Criterion(
        (tile: Tile): boolean =>
          tile.isLand() && terrainEntry(tile.terrain())?.city === true
      )
    ),
    new Distribution(
      'civ3-goody-hut:goody-hut/distribution/apart',
      new Criterion(noHutWithin(BETWEEN_VILLAGES, game.goodyHuts))
    ),
    new Distribution(
      'civ3-goody-hut:goody-hut/distribution/chance',
      new Criterion(chance(1 / LAND_PER_VILLAGE, game.rng))
    ),
    new Built(
      'civ3-goody-hut:world/built/villages',
      new Effect(distributeHuts(game.goodyHuts, game.rules))
    )
  );

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
