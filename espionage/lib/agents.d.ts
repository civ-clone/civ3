import { Game } from '@civ-clone/core-game';
import PlantedSpy from '../Records/PlantedSpy';
import Player from '@civ-clone/core-player/Player';
import SpiesWatchedFor from '../Records/SpiesWatchedFor';
type Records = Pick<Game, 'interactions'>;
/** The spy `holder` has with `host`, if there is one. */
export declare const spyOf: (
  holder: Player,
  host: Player,
  { interactions }: Records
) => PlantedSpy | null;
/** What says that `host` is on the lookout for `holder`'s spies. */
export declare const watchFor: (
  holder: Player,
  host: Player,
  { interactions }: Records
) => SpiesWatchedFor | null;
/** Whether `player`'s spies are veterans, as a government that spies on its own people has them. */
export declare const hasVeteranSpies: (
  player: Player,
  game: Pick<Game, 'playerGovernments'>
) => boolean;
export {};
