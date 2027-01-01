import { Game, defaultGame } from '@civ-clone/core-game';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import Agents from './Strategies/Agents';
import Airlifts from './Strategies/Airlifts';
import Barricades from './Strategies/Barricades';
import Bombardment from './Strategies/Bombardment';
import Colonists from './Strategies/Colonists';
import ColonyGuards from './Strategies/ColonyGuards';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Errands from './lib/Errands';
import Guns from './Strategies/Guns';
import Leaders from './Strategies/Leaders';
import arms from './Rules/Player/arms';
import battleOdds from './Rules/Player/battle-odds';
import bombardment from './Rules/Player/bombardment';
import budget from './Rules/Player/budget';
import emergency from './Rules/Player/emergency';
import favours from './Rules/Player/favours';
import growth from './Rules/Player/growth';
import patrols from './Rules/Player/patrols';
import rearm from './Rules/Player/rearm';
import rearrange from './Rules/Player/rearrange';
import { High, Normal } from '@civ-clone/core-rule/Priorities';
import NuclearWeapons from './Strategies/NuclearWeapons';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Priority from '@civ-clone/core-strategy/Rules/Priority';
import Stranded from './Strategies/Stranded';
import Strategy from '@civ-clone/core-strategy/Strategy';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import RadarTowers from './Strategies/RadarTowers';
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
    // Before the turn's shopping, which every turn goes down to what is kept back, and would leave nothing for an agent.
    new Priority(
      'civ3-computer-player:strategy/priority/agents-first',
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy instanceof Agents
      ),
      new Effect(() => new High())
    ),
    // Before the work on the land that any other worker does, and whatever else a unit in a city would be told to.
    new Priority(
      'civ3-computer-player:strategy/priority/errands-first',
      new Criterion((action: PlayerAction, strategy: Strategy): boolean =>
        [ColonyGuards, Errands].some((Type) => strategy instanceof Type)
      ),
      new Effect(() => new High())
    ),
    // After whoever an army waits for has joined it.
    new Priority(
      'civ3-computer-player:strategy/priority/airlifts',
      new Criterion(
        (action: PlayerAction, strategy: Strategy): boolean =>
          strategy instanceof Airlifts && !(action instanceof AfterTurn)
      ),
      new Effect(() => new Normal())
    ),
    ...playerSettling(game),
    ...arms(game),
    ...battleOdds(game),
    ...bombardment(),
    ...budget(game),
    ...emergency(game),
    ...favours(),
    ...growth(game),
    ...patrols(game),
    ...rearm(game),
    ...rearrange(game)
  );
  game.strategies.register(
    new Airlifts(game),
    new Bombardment(game),
    new Colonists(game),
    new ColonyGuards(game),
    new Guns(game),
    new Leaders(game),
    new NuclearWeapons(game),
    new RadarTowers(game),
    // After the other errands: they are asked in this order, and a new colony or a Radar Tower is worth more.
    new Barricades(game),
    new Stranded(game),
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
    ),
    new Agents(game)
  );
};

// The plugin loader imports each package for this side effect.
register(defaultGame);

export default register;
