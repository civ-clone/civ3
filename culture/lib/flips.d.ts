import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
export type FlipsGame = Pick<
  Game,
  | 'cities'
  | 'cityImprovements'
  | 'extension'
  | 'pendingEffects'
  | 'players'
  | 'units'
>;
/** The land units in `city` that can fight: what keeps a city from going over, and its people from resisting. */
export declare const garrisonOf: (
  city: City,
  { units }: Pick<Game, 'units'>
) => Unit[];
export declare const capitalOf: (
  player: Player,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
) => City | null;
/** The chance in a turn that a city goes over to a rival, from the numbers it depends on. */
export declare const flipChance: ({
  citizens,
  resisting,
  tiles,
  moreCultureHere,
  mood,
  theirCulture,
  ourCulture,
  garrison,
  toTheirCapital,
  toOurCapital,
}: {
  /** The rival's people in the city, those of them that resist included, and those tiles round it within their borders. */
  citizens: number;
  resisting: number;
  tiles: number;
  /** Whether the rival has gathered more culture in this city than its owner has. */
  moreCultureHere: boolean;
  mood: 'disorder' | 'celebrating' | 'calm';
  theirCulture: number;
  ourCulture: number;
  garrison: number;
  toTheirCapital: number;
  toOurCapital: number;
}) => number;
/** The chance that `city` goes over to `rival` this turn. */
export declare const chanceOfFlip: (
  city: City,
  rival: Player,
  game: FlipsGame
) => number;
export default chanceOfFlip;
