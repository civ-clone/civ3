import { Caution, MissionEntry } from './missions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/**
 * What a mission in `city` costs `player`, in gold: more the further it is from their nearest city, and the larger it is.
 *  As players' study of the original has it (https://civfanatics.com/?p=283), with the rules file's own costs.
 */
export declare const missionPrice: (
  { name, cost }: MissionEntry,
  city: City,
  player: Player,
  caution: Caution,
  game: Game
) => number;
export default missionPrice;
