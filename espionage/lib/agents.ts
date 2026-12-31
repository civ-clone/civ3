import { Communism, Fascism } from '../../government/Governments';
import { Game } from '@civ-clone/core-game';
import PlantedSpy from '../Records/PlantedSpy';
import Player from '@civ-clone/core-player/Player';
import SpiesWatchedFor from '../Records/SpiesWatchedFor';
import governmentOf from '../../government/lib/governmentOf';

type Records = Pick<Game, 'interactions'>;

/** The spy `holder` has with `host`, if there is one. */
export const spyOf = (
  holder: Player,
  host: Player,
  { interactions }: Records
): PlantedSpy | null =>
  interactions
    .getByPlayers(holder, host)
    .find(
      (interaction): interaction is PlantedSpy =>
        interaction instanceof PlantedSpy && interaction.holder() === holder
    ) ?? null;

/** What says that `host` is on the lookout for `holder`'s spies. */
export const watchFor = (
  holder: Player,
  host: Player,
  { interactions }: Records
): SpiesWatchedFor | null =>
  interactions
    .getByPlayers(holder, host)
    .find(
      (interaction): interaction is SpiesWatchedFor =>
        interaction instanceof SpiesWatchedFor &&
        interaction.holder() === holder
    ) ?? null;

/** Whether `player`'s spies are veterans, as a government that spies on its own people has them. */
export const hasVeteranSpies = (
  player: Player,
  game: Pick<Game, 'playerGovernments'>
): boolean =>
  ([Communism, Fascism] as unknown[]).includes(
    governmentOf(player, game).government
  );
