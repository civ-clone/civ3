// What a computer player puts first while it is small: cities before Wonders, a government before anything else that can
//  be learnt, and learning before a treasury it has no use for. Ours, as how the original's decide isn't known.
import { mayMakeSettlers } from '../../lib/settling';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceGrade from '@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade';
import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Despotism } from '../../../government/Governments';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import ScienceRateWanted, {
  ScienceRateState,
} from '@civ-clone/base-strategy-ai/Rules/ScienceRateWanted';
import { Settlers } from '../../../unit/Units';
import { unitGold, unitUpkeep } from '../../../treasury/lib/unitUpkeep';
import Wonder from '@civ-clone/core-wonder/Wonder';
import governmentOf from '../../../government/lib/governmentOf';
import isHuman from '../../../difficulty/isHuman';
import { playerBuildings } from '../../../city-improvement/lib/buildings';
import toGovernment from '../../lib/toGovernment';

/** Nobody starts a Wonder with fewer cities than this, before this turn. */
export const CITIES_FOR_WONDERS = 6;
export const WONDERS_ANYWAY = 100;

/** How much keener a player still under Despotism is on what leads it to another government. */
export const KEEN = 12;

/** What it keeps back for each city, where gold buys nothing. */
export const RESERVE = 30;
export const RESERVE_PER_CITY = 5;

/** All `player` pays in a turn for buildings and units, which with no tax comes out of what they have. */
export const upkeepOf = (player: Player, game: Game): number =>
  unitGold(unitUpkeep(player, game)) +
  playerBuildings(player, game).reduce(
    (total, { entry }) => total + (entry.upkeep ?? 0),
    0
  );

export const getRules = (
  game: Game
): (AdvanceGrade | Build | BuildWeight | ScienceRateWanted)[] => [
  new BuildWeight(
    'civ3-computer-player:player/build-weight/cities-before-wonders',
    new Criterion(
      (player: Player, item: object): boolean =>
        Object.prototype.isPrototypeOf.call(Wonder, item) &&
        game.turn.value() < WONDERS_ANYWAY &&
        game.cities.getByPlayer(player).length < CITIES_FOR_WONDERS
    ),
    new Effect((): number => 0)
  ),

  new AdvanceGrade(
    'civ3-computer-player:player/advance-grade/government',
    new Criterion((player: Player): boolean =>
      game.playerGovernments.getByPlayer(player).is(Despotism)
    ),
    new Effect((player: Player, AdvanceType: typeof Advance): number =>
      toGovernment(game.playerResearch.getByPlayer(player)).has(AdvanceType)
        ? KEEN
        : 0
    )
  ),

  // Where people are what hurries a build, gold is only good for learning faster.
  new ScienceRateWanted(
    'civ3-computer-player:player/science-rate',
    new Criterion(
      (player: Player, { gold }: ScienceRateState): boolean =>
        governmentOf(player, game).hurriesWith !== 'gold' &&
        gold >
          RESERVE +
            RESERVE_PER_CITY * game.cities.getByPlayer(player).length +
            upkeepOf(player, game)
    ),
    new Effect(
      (player: Player, { luxuries }: ScienceRateState): number => 10 - luxuries
    )
  ),

  // Settlers a city never grows enough to send would hold up all it could build.
  new Build(
    'civ3-computer-player:city/build/settlers',
    Settlers,
    new Criterion(
      (city: City): boolean => !isHuman(city.player(), game.clients)
    ),
    new Criterion((city: City, item: unknown): boolean => item === Settlers),
    new Effect(
      (city: City): Criterion =>
        new Criterion((): boolean => mayMakeSettlers(city, game))
    )
  ),
];

export default getRules;
