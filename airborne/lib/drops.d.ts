import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** How many units each Helicopter has flown out this turn. */
export declare const lifts: {
  add: (
    unit: Unit | City,
    game: import('../../unit/lib/battles').BattlesGame
  ) => void;
  forget: (
    unit: Unit | City,
    { strategyNotes }: import('../../unit/lib/battles').BattlesGame
  ) => void;
  of: (
    unit: Unit | City,
    game: import('../../unit/lib/battles').BattlesGame
  ) => number;
};
/** Whether `city` can send a unit by air, or be sent one. */
export declare const hasAirport: (city: City, game: Game) => boolean;
/** How far, in tiles, `unit` itself drops: 0 for one that isn't a paratrooper. */
export declare const ownRange: (unit: Unit) => number;
/** Whether `unit` goes on foot, as only those do that a Helicopter takes. */
export declare const isOnFoot: (unit: Unit) => boolean;
/** The Helicopter where `unit` is that could fly it out to a tile `distance` away, or `null`. */
export declare const helicopterFor: (
  unit: Unit,
  from: Tile,
  distance: number,
  game: Game
) => Unit | null;
/** Whether `unit` can jump by itself from the city it is in to a tile `distance` away. */
export declare const canJump: (
  unit: Unit,
  from: Tile,
  distance: number,
  game: Game
) => boolean;
