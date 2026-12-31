import { chanceOfAnother, chancesAt } from '../goody-hut/villageTable';
import Action from '@civ-clone/core-goody-hut/Rules/Action';
import Effect from '@civ-clone/core-rule/Effect';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import GoodyHutAction from '@civ-clone/core-goody-hut/Action';
import { Scout } from '../unit/Units';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('villages', (): void => {
  it('should find what an add-on puts there as likely as their own things are, one with another', (): void => {
    expect(chanceOfAnother({ gold: 10, map: 20 })).to.equal(15);
    expect(chanceOfAnother(chancesAt(0, false))).to.be.closeTo(100 / 7, 0.001);
  });

  it('should hold what an add-on puts there', async (): Promise<void> => {
    const { game, player, at, roll } = await setUp();
    let found = 0;

    class Relic extends GoodyHutAction {
      perform(): void {
        found++;
      }
    }

    game.rules.register(
      new Action(
        'test:goody-hut/action/relic',
        new Effect(
          (goodyHut: GoodyHut, unit: Unit): GoodyHutAction =>
            new Relic(goodyHut, unit)
        )
      )
    );

    const hut = new GoodyHut(at(5, 5), game.rules);

    game.goodyHuts.register(hut);
    // The last of what it could hold.
    roll(0.9999);
    hut.process(new Scout(null, player, at(5, 5), game.rules));

    expect(found).to.equal(1);
  });
});
