import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
export type BattlesGame = Pick<Game, 'strategyNotes' | 'turn'>;
/** How often a unit, or a city, has done something this turn. Kept in a note, so that a save has it. */
export declare const counted: (what: string) => {
    add: (unit: Unit | City, game: BattlesGame) => void;
    forget: (unit: Unit | City, { strategyNotes }: BattlesGame) => void;
    of: (unit: Unit | City, game: BattlesGame) => number;
};
/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
export declare const attacks: {
    add: (unit: Unit | City, game: BattlesGame) => void;
    forget: (unit: Unit | City, { strategyNotes }: BattlesGame) => void;
    of: (unit: Unit | City, game: BattlesGame) => number;
}, wins: {
    add: (unit: Unit | City, game: BattlesGame) => void;
    forget: (unit: Unit | City, { strategyNotes }: BattlesGame) => void;
    of: (unit: Unit | City, game: BattlesGame) => number;
};
