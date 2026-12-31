import ContactTerm from '@civ-clone/base-deal-term-contact/ContactTerm';
import Deal from '@civ-clone/core-deal/Deal';
import { PrintingPress } from '../science/Advances';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('communications', function (): void {
  this.timeout(20000);

  [0, 1].forEach((knows) =>
    it(`should be tradable once ${
      ['whoever gives', 'whoever gets'][knows]
    } them has Printing Press`, async (): Promise<void> => {
      const { game, player, enemy, addPlayer } = await setUp(),
        term = new ContactTerm(enemy, player, addPlayer()),
        available = (): boolean[] =>
          game.rules.process(
            TermAvailable,
            term,
            new Deal(player, enemy, term),
            null
          );

      expect(available()).to.eql([false]);
      game.playerResearch
        .getByPlayer([enemy, player][knows])
        .addAdvance(PrintingPress);
      expect(available()).to.eql([true]);
    })
  );
});
