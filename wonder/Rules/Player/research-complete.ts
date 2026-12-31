import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Advance from '@civ-clone/core-science/Advance';
import BuildingEntry from '../../../city-improvement/BuildingEntry';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Obsolete from '@civ-clone/core-wonder/Rules/Obsolete';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { Contact } from '../../../diplomacy/Interactions';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isStanding from '@civ-clone/base-wonder/lib/isStanding';

type ResearchGame = Pick<
  Game,
  'cityImprovements' | 'interactions' | 'playerResearch' | 'rules' | 'wonders'
>;

/** How many civilizations that `player` has met know `AdvanceType`: not whoever an add-on keeps out of the contest, as its city states are. */
const knownBy = (
  AdvanceType: typeof Advance,
  player: Player,
  { interactions, playerResearch, rules }: ResearchGame
): number =>
  civilizations(
    playerResearch
      .filter((research) => research.completed(AdvanceType))
      .map((research) => research.player())
      .filter((other) =>
        interactions
          .getByPlayers(player, other)
          .some((interaction) => interaction instanceof Contact)
      ),
    rules
  ).length;

/** Gives `player`, once, all that `entry`'s Wonder brings and enough others know: what they knew before it was built. */
const learnShared = (
  player: Player,
  { building, obsoleteWith, sharedAdvances }: BuildingEntry,
  game: ResearchGame & Pick<Game, 'advances'>
): void => {
  const research = game.playerResearch.getByPlayer(player);

  if (
    isBarbarian(player) ||
    research.completed(obsoleteWith!) ||
    !game.wonders
      .getByPlayer(player)
      .some((wonder) => wonder instanceof building && isStanding(wonder))
  ) {
    return;
  }

  game.advances
    .entries()
    .filter(
      (advance) =>
        !research.completed(advance) &&
        knownBy(advance, player, game) >= sharedAdvances!
    )
    .forEach((advance) => research.addAdvance(advance));
};

/** The same at the start of each of its owner's turns: for one just built, or just taken with its city. */
export const sharedAtTurnStart = (
  table: BuildingEntry[],
  game: ResearchGame & Pick<Game, 'advances'>
): TurnStart[] =>
  table
    .filter(({ sharedAdvances }) => sharedAdvances !== undefined)
    .map(
      (entry) =>
        new TurnStart(
          `civ3-wonder:player/turn-start/${entry.building.name}`,
          new Effect((player: Player): void => learnShared(player, entry, game))
        )
    );

/**
 * What an advance does to the Wonders in `table`: it ends some for the player that learns it, who is told; and a player
 *  with the Great Library is given any that enough others it has met know.
 */
export const getRules = (
  table: BuildingEntry[],
  game: ResearchGame
): Complete[] => [
  new Complete(
    'civ3-wonder:player/research-complete/obsolete',
    new Effect((playerResearch: PlayerResearch, advance: Advance): void =>
      game.wonders
        .getByPlayer(playerResearch.player())
        .filter(
          (wonder) =>
            isStanding(wonder) &&
            table.some(
              ({ building, obsoleteWith }) =>
                obsoleteWith !== undefined &&
                advance instanceof obsoleteWith &&
                wonder instanceof building
            )
        )
        .forEach((wonder) =>
          game.rules.process(Obsolete, wonder, wonder.city())
        )
    )
  ),

  ...table
    .filter(({ sharedAdvances }) => sharedAdvances !== undefined)
    .map(
      ({ building, obsoleteWith, sharedAdvances }) =>
        new Complete(
          `civ3-wonder:player/research-complete/${building.name}`,
          new Effect((playerResearch: PlayerResearch, advance: Advance): void =>
            game.wonders
              .filter(
                (wonder) => wonder instanceof building && isStanding(wonder)
              )
              .map((wonder) =>
                game.playerResearch.getByPlayer(wonder.city().player())
              )
              .filter(
                (research) =>
                  !isBarbarian(research.player()) &&
                  !research.completed(obsoleteWith!) &&
                  !research.completed(advance.sourceClass()) &&
                  knownBy(advance.sourceClass(), research.player(), game) >=
                    sharedAdvances!
              )
              .forEach((research) => research.addAdvance(advance.sourceClass()))
          ),
          new Description({
            type: 'shared_advances',
            subject: building,
            value: sharedAdvances!,
          })
        )
    ),
];

export default getRules;
