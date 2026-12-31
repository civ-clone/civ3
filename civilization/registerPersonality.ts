import {
  ArmyScale,
  BoldnessScale,
  BuildingScale,
  LearningScale,
  SeafaringScale,
  SettlingScale,
  StewardshipScale,
  WarWearinessScale,
} from '@civ-clone/base-leader-personality/Scales';
import { ownPlace } from '@civ-clone/base-leader-personality/lib/playerPlace';
import {
  AggressionScale,
  MilitarismScale,
} from '@civ-clone/core-civilization/LeaderScale';
import { FutureTechnology } from '../science/Advances';
import { advanceTable } from '../science/advanceTable';
import { Game } from '@civ-clone/core-game';
import Advance from '@civ-clone/core-science/Advance';
import AdvanceGrade from '@civ-clone/base-leader-personality/Rules/Player/AdvanceGrade';
import ArmySize from '@civ-clone/base-leader-personality/Rules/Player/ArmySize';
import OverseasReach from '@civ-clone/base-leader-personality/Rules/Player/OverseasReach';
import OverseasSettlers from '@civ-clone/base-leader-personality/Rules/Player/OverseasSettlers';
import SeaAmbition from '@civ-clone/base-leader-personality/Rules/Player/SeaAmbition';
import AttackConfidence from '@civ-clone/base-leader-personality/Rules/Player/AttackConfidence';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import Diplomatic from '@civ-clone/base-unit-type-diplomatic/Diplomatic';
import Effect from '@civ-clone/core-rule/Effect';
import Expansion from '@civ-clone/base-leader-personality/Rules/Player/Expansion';
import HomeGuard from '@civ-clone/base-leader-personality/Rules/Player/HomeGuard';
import LandCare from '@civ-clone/base-leader-personality/Rules/Player/LandCare';
import { Library } from '@civ-clone/base-city-improvement-library/Library';
import MarchCaution from '@civ-clone/base-leader-personality/Rules/Player/MarchCaution';
import MilitaryUnhappinessTolerance from '@civ-clone/base-leader-personality/Rules/Player/MilitaryUnhappinessTolerance';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import PollutionConcern from '@civ-clone/base-leader-personality/Rules/Player/PollutionConcern';
import Rule from '@civ-clone/core-rule/Rule';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import ScienceBias from '@civ-clone/base-leader-personality/Rules/Player/ScienceBias';
import Terraforms from '@civ-clone/base-unit-trait-terraforms/Terraforms';
import TraitRegistry from '@civ-clone/core-civilization/TraitRegistry';
import WantedAdvances from '@civ-clone/base-leader-personality/Rules/Player/WantedAdvances';
import Unit from '@civ-clone/core-unit/Unit';
import { University } from '@civ-clone/base-city-improvement-university/University';
import WarStrain from '@civ-clone/base-leader-personality/Rules/Player/WarStrain';
import Wonder from '@civ-clone/core-wonder/Wonder';
import Worker from '@civ-clone/base-unit-type-worker/Worker';
import advanceGrades from './AdvanceGrades';
import { hasTrait } from '@civ-clone/core-unit/traits';
import between, {
  placeReader,
} from '@civ-clone/base-leader-personality/lib/byPlace';
import {
  PersonalityRegistry,
  personalities,
} from '@civ-clone/base-leader-personality/Personality';
import registerPersonalities from '@civ-clone/base-leader-personality/registerPersonalities';

// What a city builds for science.
const forScience: object[] = [Library, University];

const isImprovement = (item: object): boolean =>
  Object.prototype.isPrototypeOf.call(CityImprovement, item) &&
  !Object.prototype.isPrototypeOf.call(Wonder, item);

// A unit built to fight: not Settlers or another worker (`Terraforms`), and not a Diplomat or Caravan (`NonCombatant`),
//  as `ruleRegistry`, the game's rules, declare them. A build item is a class, which has no rules of its own to ask.
//  Without them, the `Worker` and `Diplomatic` classes, as before unit traits: never another registry, which would
//  silently find no traits and count Settlers as military.
export const isMilitary = (
  item: object,
  ruleRegistry?: RuleRegistry
): boolean =>
  Object.prototype.isPrototypeOf.call(Unit, item) &&
  (ruleRegistry === undefined
    ? !Object.prototype.isPrototypeOf.call(Worker, item) &&
      !Object.prototype.isPrototypeOf.call(Diplomatic, item)
    : !hasTrait(item as typeof Unit, Terraforms, ruleRegistry) &&
      !hasTrait(item as typeof Unit, NonCombatant, ruleRegistry));

const gradesByAdvance = new Map<typeof Advance, [number, number]>(
  advanceGrades.map(([AdvanceType, base, ideology]) => [
    AdvanceType,
    [base, ideology],
  ])
);

/**
 * The rules for the leaders' traits in `traitRegistry`. `ruleRegistry`, the game's rules, says which build items are
 *  military units, by their unit traits; without it, by their classes.
 */
export const personalityRules = (
  traitRegistry: TraitRegistry,
  ruleRegistry?: RuleRegistry,
  personalityRegistry?: PersonalityRegistry
): Rule[] => {
  const place = placeReader(traitRegistry, undefined, personalityRegistry),
    ideology = (player: Player): number => 0 - place(player, MilitarismScale),
    mood = (player: Player): number => place(player, AggressionScale),
    // Each behaviour goes by a scale of its own, which follows one of those three until a player is given a place on
    //  it (base-leader-personality's `Scales`): the original's leaders, and a player moved only on the three, get
    //  the same numbers as before, to the last bit.
    learning = (player: Player): number => place(player, LearningScale),
    building = (player: Player): number => place(player, BuildingScale),
    // War weariness runs the other way from what its rule asks, how much a leader tolerates; `0 -` as below.
    tolerance = (player: Player): number =>
      0 - place(player, WarWearinessScale),
    settling = (player: Player): number => place(player, SettlingScale),
    seafaring = (player: Player): number => place(player, SeafaringScale),
    boldness = (player: Player): number => place(player, BoldnessScale),
    // The army's scale runs the other way from Ideology; `0 -` so that the middle is 0, not −0.
    peaceable = (player: Player): number => 0 - place(player, ArmyScale),
    // Pollution goes by two scales at once, which one place can't stand for exactly: a player's own, or `null`.
    stewardship = (player: Player): number | null =>
      ownPlace(player, StewardshipScale, personalityRegistry);

  return [
    new ScienceBias(new Effect((player: Player): number => learning(player))),

    new MilitaryUnhappinessTolerance(
      new Effect((player: Player): number => tolerance(player))
    ),

    // Every advance but the ones that only add to the score, as an era ends only once its advances are known.
    new WantedAdvances(
      new Effect(() =>
        advanceTable
          .map(({ advance }) => advance)
          .filter((AdvanceType) => AdvanceType !== FutureTechnology)
      )
    ),

    new Expansion(
      new Effect((player: Player): number =>
        between(settling(player), 1 / 3, 1, 5 / 3)
      )
    ),
    new Expansion(
      new Effect((player: Player): number => 6 / (6 - ideology(player)))
    ),

    new BuildWeight(
      new Effect((player: Player, item: object): number =>
        isImprovement(item)
          ? (building(player) + 3) / 3
          : isMilitary(item, ruleRegistry)
          ? (3 - building(player)) / 3
          : 1
      )
    ),

    new AdvanceGrade(
      new Effect(
        (player: Player, AdvanceType: typeof Advance): number =>
          gradesByAdvance.get(AdvanceType)?.[0] ?? 0
      )
    ),
    new AdvanceGrade(
      new Effect(
        (player: Player, AdvanceType: typeof Advance): number =>
          learning(player) * (gradesByAdvance.get(AdvanceType)?.[1] ?? 0)
      )
    ),

    new AttackConfidence(
      new Effect((player: Player): number =>
        between(boldness(player), 0.9, 1, 1.25)
      )
    ),

    new OverseasSettlers(
      new Effect((player: Player): number =>
        between(seafaring(player), 0, 0, 0.5)
      )
    ),

    // Learning also shows in what cities build first: what makes science counts for twice as much to a scholarly leader,
    //  and half as much to one who cares little for it.
    new BuildWeight(
      new Effect((player: Player, item: object): number =>
        forScience.includes(item) ? between(learning(player), 0.5, 1, 2) : 1
      )
    ),

    // War weariness: a leader placed above the middle of its scale has fewer attackers out
    //  at once, at its end one for each eight cities. Only one given a place of its own: the original's weary leaders
    //  are its Militaristic ones, who mind no more than which government suits them.
    new WarStrain(
      new Effect((player: Player): number =>
        between(
          ownPlace(player, WarWearinessScale, personalityRegistry) ?? 0,
          0,
          0,
          8
        )
      )
    ),

    // The land: a leader who looks after it keeps twice the workers improving it, and a
    //  careless one half as many.
    new LandCare(
      new Effect((player: Player): number =>
        between(place(player, StewardshipScale), 0.5, 1, 2)
      )
    ),

    // Marching: a cautious leader marches only on the cities of a player it's a match for.
    //  The rest, like every leader before, march on whoever is nearest.
    new MarchCaution(
      new Effect((player: Player): number => between(boldness(player), 1, 0, 0))
    ),

    // The home guard: a cautious leader keeps half as many defenders again in its cities, and a bold one half as many,
    //  with the rest free to fight.
    new HomeGuard(
      new Effect((player: Player): number =>
        between(boldness(player), 1.5, 1, 0.5)
      )
    ),

    // And once home is full, a leader who stays ashore settles overseas from only a quarter of its cities
    //; everyone else's go from them all.
    new OverseasReach(
      new Effect((player: Player): number =>
        between(seafaring(player), 0.25, 1, 1)
      )
    ),

    new SeaAmbition(
      new Effect((player: Player): number =>
        between(seafaring(player), 0.5, 1, 1.5)
      )
    ),

    new ArmySize(
      new Effect((player: Player, rival: Player | null): number =>
        rival === null
          ? between(peaceable(player), 1, 1, 0.5)
          : between(peaceable(player), 2, 1, 1)
      )
    ),

    new PollutionConcern(
      new Effect((player: Player): number => {
        const own = stewardship(player);

        return own === null
          ? between(ideology(player), 0.75, 1, 1.5)
          : between(own, 0.5625, 1, 1.875);
      })
    ),
    new PollutionConcern(
      new Effect((player: Player): number =>
        stewardship(player) === null ? between(mood(player), 1.25, 1, 0.75) : 1
      )
    ),
  ];
};

export const register = (game: Game): void => {
  registerPersonalities(game);

  game.rules.register(
    ...personalityRules(game.traits, game.rules, game.extension(personalities))
  );
};

export default register;
