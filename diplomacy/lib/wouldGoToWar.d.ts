import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
/**
 * Whether computer player `player` would go to war with computer player `other`, or carry on with the one they are at.
 *  Where Civilization's would, but for this: it starts none with somebody it signed a peace with lately, nor with one it
 *  isn't stronger than, by more the better it likes them; and after `LONG_WAR` turns it has had enough
 *  of one it isn't winning easily.
 */
export declare const wouldGoToWar: (
  dependencies: Dependencies,
  player: Player,
  other: Player
) => boolean;
export default wouldGoToWar;
