import { Game, defaultGame } from '@civ-clone/core-game';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import Bombardment from './Strategies/Bombardment';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Leaders from './Strategies/Leaders';
import bombardment from './Rules/Player/bombardment';
import emergency from './Rules/Player/emergency';
import growth from './Rules/Player/growth';
import patrols from './Rules/Player/patrols';
import rearrange from './Rules/Player/rearrange';
import { Normal } from '@civ-clone/core-rule/Priorities';
import NuclearWeapons from './Strategies/NuclearWeapons';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-strategy/Rules/Priority';
import Strategy from '@civ-clone/core-strategy/Strategy';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { RESERVE, RESERVE_PER_CITY } from './Rules/Player/growth';
import playerSettling from './Rules/Player/settling';

/** The most units a computer player pays to upgrade in a turn. */
export const UPGRADES_A_TURN = 3;

export const register = (game: Game): void => {
  game.rules.register(
    // What a player's cities need is paid for before any upgrade is: a strategy with no priority comes after those that
    //  have one, and in the order they were registered in, which would put these first.
    new Priority(
      'civ3-computer-player:strategy/priority/upgrades-last',
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          action instanceof AfterTurn && !(strategy instanceof UpgradeUnits)
      ),
      new Effect(() => new Normal())
    ),
    ...playerSettling(game),
    ...bombardment(),
    ...emergency(game),
    ...growth(game),
    ...patrols(game),
    ...rearrange(game)
  );
  game.strategies.register(
    new Bombardment(game),
    new Leaders(game),
    new NuclearWeapons(game),
    new UpgradeUnits(
      game.rules,
      game.cities,
      game.units,
      game.playerTreasuries,
      {
        reserve: (cities: number): number =>
          RESERVE + RESERVE_PER_CITY * cities,
        aTurn: UPGRADES_A_TURN,
      }
    )
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
