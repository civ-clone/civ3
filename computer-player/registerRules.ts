import { Game, defaultGame } from '@civ-clone/core-game';
import Bombardment from './Strategies/Bombardment';
import Leaders from './Strategies/Leaders';
import bombardment from './Rules/Player/bombardment';
import emergency from './Rules/Player/emergency';
import growth from './Rules/Player/growth';
import patrols from './Rules/Player/patrols';
import rearrange from './Rules/Player/rearrange';
import NuclearWeapons from './Strategies/NuclearWeapons';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { RESERVE, RESERVE_PER_CITY } from './Rules/Player/growth';
import playerSettling from './Rules/Player/settling';

/** The most units a computer player pays to upgrade in a turn. */
export const UPGRADES_A_TURN = 3;

export const register = (game: Game): void => {
  game.rules.register(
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
