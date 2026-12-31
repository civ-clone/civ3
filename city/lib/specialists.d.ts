import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';
export interface SpecialistEntry {
    specialist: typeof Specialist;
    /** The advance its player needs. */
    advance?: typeof Advance;
    /** What it gives, whatever the city is doing. */
    gives?: [YieldType: new (value: number, provider: string) => Yield, number];
    /** How much commerce it wins back from corruption, and as many shields from waste. */
    recovers?: number;
    /** The shields it adds to a building or a Wonder. */
    builds?: number;
}
/** Every kind of specialist, in the order a player goes through them. The first is what a citizen taken off a tile becomes. */
export declare const specialistTable: SpecialistEntry[];
/** How many of `city`'s specialists are of a kind. */
export declare const countOf: (city: City, SpecialistType: typeof Specialist, { specialists }: Pick<Game, "specialists">) => number;
/** What `city`'s specialists add up to in `what`. */
export declare const totalOf: (city: City, what: "recovers" | "builds", game: Pick<Game, "specialists">) => number;
