import StrategyNote, {
  generateKey,
} from '@civ-clone/core-strategy/StrategyNote';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';

type PlansGame = Pick<Game, 'strategyNotes' | 'turn'>;

const keyFor = (player: Player): string =>
  generateKey('civ3-espionage:plans', player);

/** Whose plans `player` stole this turn. */
const plansOf = (
  player: Player,
  { strategyNotes, turn }: PlansGame
): Player[] => {
  const [on, ...rivals] = strategyNotes
    .getByKey<[number, ...Player[]]>(keyFor(player))
    ?.value() ?? [0];

  return on === turn.value() ? rivals : [];
};

/** The tiles of the units `player` knows of from plans stolen this turn, which are good until it ends. */
export const tilesInPlans = (
  player: Player,
  game: PlansGame & Pick<Game, 'units'>
): Tile[] =>
  plansOf(player, game).flatMap((rival) =>
    game.units
      .getByPlayer(rival)
      .filter((unit) => !unit.destroyed())
      .map((unit) => unit.tile())
  );

/** Notes that `player` has `rival`'s plans, and what they show of the map. */
export const notePlans = (player: Player, rival: Player, game: Game): void => {
  game.strategyNotes.replace(
    new StrategyNote(keyFor(player), [
      game.turn.value(),
      ...plansOf(player, game).filter((other) => other !== rival),
      rival,
    ])
  );

  const map = game.playerWorlds.getByPlayer(player);

  map.register(
    ...new Set(tilesInPlans(player, game).filter((tile) => !map.includes(tile)))
  );
};
