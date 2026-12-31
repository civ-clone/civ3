import { Action } from '@civ-clone/core-unit/Rules/Action';
import {
  ClearForest,
  ClearJungle,
  ClearSwamp,
  PlantForest,
} from '../../Actions';
import { Game } from '@civ-clone/core-game';
import BuildOnCitySquare from '../BuildOnCitySquare';
import Terrain from '@civ-clone/core-terrain/Terrain';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Description from '@civ-clone/core-rule/Description';
/** A terrain conversion, and the terrains it changes (to its `result`). */
export type TerrainConversion = [
  (
    | typeof ClearJungle
    | typeof ClearForest
    | typeof PlantForest
    | typeof ClearSwamp
  ),
  ...(typeof Terrain)[]
];
/** The terrain each conversion changes, in the order its action rules are offered. */
export declare const terrainConversions: TerrainConversion[];
/** What a conversion's action rule says it does, for the Civilopedia. */
export declare const terrainConversionDescription: ([
  ActionType,
  ...terrains
]: TerrainConversion) => Description;
/** What a pillage takes, and in what order: nothing else on a tile, such as pollution, is pillaged. */
export declare const pillageOrder: (typeof TileImprovement)[];
/** Whether the rule set itself has `improvement` pillaged: an add-on's is for its `Pillageable` rules to say (`mayBePillaged`). */
export declare const pillageable: (improvement: TileImprovement) => boolean;
export declare const getRules: (game: Game) => (Action | BuildOnCitySquare)[];
export default getRules;
