import ContactTerm from '@civ-clone/base-deal-term-contact/ContactTerm';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { PrintingPress } from '../../science/Advances';
import Term from '@civ-clone/core-deal/Term';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';

/** Communications with somebody can be part of a deal once either civilization has Printing Press. */
export const getRules = (game: Game): TermAvailable[] => [
  new TermAvailable(
    'civ3-diplomacy:term/available/contact',
    new Criterion((term: Term): boolean => term instanceof ContactTerm),
    new Effect((term: Term): boolean =>
      [term.from(), term.to()].some(
        (player) =>
          game.playerResearch
            .getBy('player', player)[0]
            ?.completed(PrintingPress) ?? false
      )
    )
  ),
];

export default getRules;
