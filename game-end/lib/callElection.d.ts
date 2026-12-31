import { VictoryGame } from './victory';
import Player from '@civ-clone/core-player/Player';
declare global {
    interface ChoiceMetaDataMap {
        'united-nations.hold-election': boolean | null;
    }
}
/**
 * Asks whoever founded the United Nations, as their turn starts, whether to hold an election, when one is due. It's held on
 *  the next turn, so that everybody else can be asked for their vote as that starts. A computer player always holds it.
 */
export declare const callElection: (player: Player, game: VictoryGame) => Promise<void>;
export default callElection;
