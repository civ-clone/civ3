import Deal from '@civ-clone/core-deal/Deal';
import DealRuns from '@civ-clone/core-deal/Rules/DealRuns';
import Effect from '@civ-clone/core-rule/Effect';
import EmbargoTerm from '@civ-clone/base-deal-term-embargo/EmbargoTerm';
import Game from '@civ-clone/core-game/Game';

/**
 * An embargo on somebody is no war, and is told of as it is signed. What it stops is in `resources/lib/lending`, and what
 *  they think of it in `lib/attitude`.
 */
export const getRules = (game: Game): DealRuns[] => [
  new DealRuns(
    'civ3-diplomacy:deal/runs/embargo-told',
    new Effect((deal: Deal): void => {
      const term = deal
        .terms()
        .find((term): term is EmbargoTerm => term instanceof EmbargoTerm);

      if (term !== undefined) {
        game.engine.emit(
          'player:embargoed',
          deal.by(),
          deal.other(),
          term.against()
        );
      }
    })
  ),
];

export default getRules;
