"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = exports.UPGRADES_A_TURN = void 0;
const core_game_1 = require("@civ-clone/core-game");
const AfterTurn_1 = require("@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn");
const Agents_1 = require("./Strategies/Agents");
const Airlifts_1 = require("./Strategies/Airlifts");
const Barricades_1 = require("./Strategies/Barricades");
const Bombardment_1 = require("./Strategies/Bombardment");
const Colonists_1 = require("./Strategies/Colonists");
const ColonyGuards_1 = require("./Strategies/ColonyGuards");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Errands_1 = require("./lib/Errands");
const Guns_1 = require("./Strategies/Guns");
const Leaders_1 = require("./Strategies/Leaders");
const arms_1 = require("./Rules/Player/arms");
const battle_odds_1 = require("./Rules/Player/battle-odds");
const bombardment_1 = require("./Rules/Player/bombardment");
const budget_1 = require("./Rules/Player/budget");
const emergency_1 = require("./Rules/Player/emergency");
const favours_1 = require("./Rules/Player/favours");
const growth_1 = require("./Rules/Player/growth");
const patrols_1 = require("./Rules/Player/patrols");
const rearm_1 = require("./Rules/Player/rearm");
const rearrange_1 = require("./Rules/Player/rearrange");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const NuclearWeapons_1 = require("./Strategies/NuclearWeapons");
const Priority_1 = require("@civ-clone/core-strategy/Rules/Priority");
const Stranded_1 = require("./Strategies/Stranded");
const UpgradeUnits_1 = require("@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits");
const RadarTowers_1 = require("./Strategies/RadarTowers");
const growth_2 = require("./Rules/Player/growth");
const settling_1 = require("./Rules/Player/settling");
/** The most units a computer player pays to upgrade in a turn. */
exports.UPGRADES_A_TURN = 3;
const register = (game) => {
    game.rules.register(
    // What a player's cities need is paid for before any upgrade is: a strategy with no priority comes after those that
    //  have one, and in the order they were registered in, which would put these first.
    new Priority_1.default('civ3-computer-player:strategy/priority/upgrades-last', new Criterion_1.default((action, strategy) => action instanceof AfterTurn_1.default && !(strategy instanceof UpgradeUnits_1.default)), new Effect_1.default(() => new Priorities_1.Normal())), 
    // Before the turn's shopping, which every turn goes down to what is kept back, and would leave nothing for an agent.
    new Priority_1.default('civ3-computer-player:strategy/priority/agents-first', new Criterion_1.default((action, strategy) => strategy instanceof Agents_1.default), new Effect_1.default(() => new Priorities_1.High())), 
    // Before the work on the land that any other worker does, and whatever else a unit in a city would be told to.
    new Priority_1.default('civ3-computer-player:strategy/priority/errands-first', new Criterion_1.default((action, strategy) => [ColonyGuards_1.default, Errands_1.default].some((Type) => strategy instanceof Type)), new Effect_1.default(() => new Priorities_1.High())), 
    // After whoever an army waits for has joined it.
    new Priority_1.default('civ3-computer-player:strategy/priority/airlifts', new Criterion_1.default((action, strategy) => strategy instanceof Airlifts_1.default && !(action instanceof AfterTurn_1.default)), new Effect_1.default(() => new Priorities_1.Normal())), ...(0, settling_1.default)(game), ...(0, arms_1.default)(game), ...(0, battle_odds_1.default)(game), ...(0, bombardment_1.default)(), ...(0, budget_1.default)(game), ...(0, emergency_1.default)(game), ...(0, favours_1.default)(), ...(0, growth_1.default)(game), ...(0, patrols_1.default)(game), ...(0, rearm_1.default)(game), ...(0, rearrange_1.default)(game));
    game.strategies.register(new Airlifts_1.default(game), new Bombardment_1.default(game), new Colonists_1.default(game), new ColonyGuards_1.default(game), new Guns_1.default(game), new Leaders_1.default(game), new NuclearWeapons_1.default(game), new RadarTowers_1.default(game), 
    // After the other errands: they are asked in this order, and a new colony or a Radar Tower is worth more.
    new Barricades_1.default(game), new Stranded_1.default(game), new UpgradeUnits_1.default(game.rules, game.cities, game.units, game.playerTreasuries, {
        reserve: (cities) => growth_2.RESERVE + growth_2.RESERVE_PER_CITY * cities,
        aTurn: exports.UPGRADES_A_TURN,
    }), new Agents_1.default(game));
};
exports.register = register;
// The plugin loader imports each package for this side effect.
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map