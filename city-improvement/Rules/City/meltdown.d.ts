import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
/** After every other rule for the turn's shields, the pollution's among them. */
export declare const MELTDOWN_PRIORITY = 3500;
/** A Nuclear Plant in a city in disorder may melt down. */
export declare const getRules: (
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'cityImprovements'
    | 'engine'
    | 'rng'
    | 'rules'
    | 'tileImprovements'
  >
) => ProcessYield[];
export default getRules;
