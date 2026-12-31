import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
export type BattlesGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
export declare const attacks: {
    add: (unit: Unit, game: BattlesGame) => void;
    forget: (unit: Unit, { strategyNotes }: BattlesGame) => void;
    of: (unit: Unit, game: BattlesGame) => number;
  },
  wins: {
    add: (unit: Unit, game: BattlesGame) => void;
    forget: (unit: Unit, { strategyNotes }: BattlesGame) => void;
    of: (unit: Unit, game: BattlesGame) => number;
  };
