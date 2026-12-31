import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import { Game } from '@civ-clone/core-game';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
/** A city's culture and people, as a client shows them. */
export type CityCulture = {
    /** What its owner has gathered there, and what its borders grow at next, or `null` when they never will. */
    gathered: number;
    next: number | null;
    /** Its citizens of other civilizations, and how many of them resist. */
    foreigners: {
        player: Player;
        citizens: number;
        resisting: number;
    }[];
};
export declare const cityCulture: (city: City, game: Game) => CityCulture;
export declare const getAdditionalData: (game?: Game) => AdditionalData[];
export declare const register: (game?: Game, additionalDataRegistry?: AdditionalDataRegistry) => void;
export default register;
