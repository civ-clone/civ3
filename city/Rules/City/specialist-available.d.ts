import { Game } from '@civ-clone/core-game';
import SpecialistAvailable from '@civ-clone/base-city-lifecycle/Rules/SpecialistAvailable';
/** Some kinds of specialist wait for an advance. */
export declare const getRules: ({
  playerResearch,
}: Pick<Game, 'playerResearch'>) => SpecialistAvailable[];
export default getRules;
