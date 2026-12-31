import { eraOf, eraWith } from '../../lib/era';
import Advance from '@civ-clone/core-science/Advance';
import Complete from '@civ-clone/core-science/Rules/Complete';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import { Philosophy } from '../../Advances';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import learnFree, { FreeAdvanceGame, askForOwed } from '../../lib/freeAdvance';

/** The advances that come with learning another: a Scientific civilization's as it enters an era, and Philosophy's. */
export const getRules = (game: FreeAdvanceGame): (Complete | TurnStart)[] => [
  new Complete(
    'civ3-science:research/complete/new-era',
    new Low(),
    new Criterion((research: PlayerResearch): boolean =>
      hasCivilizationTrait(research.player(), 'scientific')
    ),
    new Effect((research: PlayerResearch, advance: Advance): void => {
      const known = research
          .complete()
          .map((each) => each.sourceClass<typeof Advance>()),
        now = eraWith(known),
        before = eraWith(
          known.filter((each) => each !== advance.sourceClass<typeof Advance>())
        );

      if (now > before) {
        learnFree(game, research, 1, (each) => eraOf(each) === now);
      }
    })
  ),
  // For the first to learn it.
  new Complete(
    'civ3-science:research/complete/philosophy',
    new Low(),
    new Criterion(
      (research: PlayerResearch, advance: Advance): boolean =>
        advance instanceof Philosophy &&
        !game.playerResearch.some(
          (other) => other !== research && other.completed(Philosophy)
        )
    ),
    new Effect((research: PlayerResearch): void => learnFree(game, research))
  ),
  // What a person was owed when the game was saved.
  new TurnStart(
    'civ3-science:player/turn-start/owed-advances',
    new Effect((player: Player): void => {
      askForOwed(game, player).catch(console.error);
    })
  ),
];

export default getRules;
