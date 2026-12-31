import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether a city has all that a type of unit needs: its advance, its resources and, for a ship, the coast. */
export declare const cityCanBuild: (
  game: Game
) => (city: City, UnitType: typeof Unit) => boolean;
export default cityCanBuild;
