import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { isAircraft } from './aircraft';
import stepsBetween from '../../unit/lib/steps';
import { unitEntry } from '../../unit/unitTable';

/** How far, in tiles, an aircraft sees from over a tile. No source has the number: it is mine. */
export const RECONNAISSANCE_SIGHT = 2;

type ReconnaissanceGame = Pick<Game, 'strategyNotes' | 'turn'>;

const keyFor = (player: Player): string =>
  generateKey('civ3-bombard:reconnaissance', player);

/** Where `player`'s aircraft have looked this turn, which it still knows of until the turn ends. */
export const reconnoitred = (
  player: Player,
  { strategyNotes, turn }: ReconnaissanceGame
): Tile[] => {
  const [on, ...tiles] = strategyNotes
    .getByKey<[number, ...Tile[]]>(keyFor(player))
    ?.value() ?? [0];

  return on === turn.value() ? tiles : [];
};

/** Notes that one of `player`'s aircraft has looked at `tile`. */
export const noteReconnaissance = (
  player: Player,
  tile: Tile,
  game: ReconnaissanceGame
): void =>
  game.strategyNotes.replace(
    new StrategyNote(keyFor(player), [
      game.turn.value(),
      ...reconnoitred(player, game),
      tile,
    ])
  );

/** Whether `unit` can be sent to look at `tile`. */
export const canReconnoitre = (unit: Unit, tile: Tile): boolean =>
  isAircraft(unit) &&
  tile !== unit.tile() &&
  stepsBetween(unit.tile(), tile) <= (unitEntry(unit)?.operationalRange ?? 0);
