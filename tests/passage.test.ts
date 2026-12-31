import { Railroad, Road } from '../world/TileImprovements';
import { breakOff } from '@civ-clone/core-agreement/agreeing';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { Setting, setUp } from './lib/game';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import { Contact } from '../diplomacy/Interactions';
import Embassy from '@civ-clone/base-unit-action-establish-embassy/Embassy';
import { Move } from '../unit/Actions';
import MovementCost from '@civ-clone/core-unit/Rules/MovementCost';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import Term from '@civ-clone/core-deal/Term';
import Tile from '@civ-clone/core-world/Tile';
import { Warrior } from '../unit/Units';
import { expect } from 'chai';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

describe('a right of passage', function (): void {
  this.timeout(20000);

  const agree = (
      { game, player, enemy }: Setting,
      ...terms: Term[]
    ): Agreement => {
      const agreement = new Agreement(enemy, player, terms, 20, 1);

      game.extension(agreements).register(agreement);

      return agreement;
    },
    causes = (
      { game }: Setting,
      ...[holder, toward]: Parameters<typeof attitudeReasons> extends [
        any,
        infer H,
        infer T
      ]
        ? [H, T]
        : never
    ): Record<string, number> =>
      Object.fromEntries(
        attitudeReasons(game, holder, toward).map(({ cause, value }) => [
          cause,
          value,
        ])
      );

  it('should be what opens another’s roads and railroads', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      cost = (unit: Warrior, from: Tile, to: Tile): number =>
        Math.min(
          ...game.rules.process(
            MovementCost,
            unit,
            new Move(from, to, unit, game.rules)
          )
        ),
      [theirs, next] = [at(12, 6), at(13, 6)],
      [free, open] = [at(3, 14), at(4, 14)];

    addCity(enemy, 12, 5);
    expect(
      [theirs, next, free, open].map((tile) => holderOf(tile) === enemy)
    ).to.deep.equal([true, true, false, false]);
    [theirs, next, free, open].forEach((tile) => new Road(tile, game.rules));

    const ours = new Warrior(null, player, theirs, game.rules),
      own = new Warrior(null, enemy, theirs, game.rules);

    expect(cost(ours, free, open)).to.equal(1 / 3);
    expect(cost(own, theirs, next)).to.equal(1 / 3);
    expect(cost(ours, theirs, next)).to.equal(1);

    agree(setting, new RightOfPassageTerm(enemy, player));
    expect(cost(ours, theirs, next)).to.equal(1 / 3);

    [theirs, next].forEach((tile) => new Railroad(tile, game.rules));
    expect(cost(ours, theirs, next)).to.equal(0);
  });

  it('should warm both, and an embassy whoever has it opened with them', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy } = setting;

    class LoanTerm extends Term {
      runs = (): boolean => true;
    }

    game.interactions.register(new Contact(player, enemy, game.rules));
    agree(setting, new RightOfPassageTerm(enemy, player));
    agree(setting, new LoanTerm(enemy, player));
    agree(setting, new LoanTerm(player, enemy));
    game.interactions.register(new Embassy(player, enemy, game.rules));

    expect(causes(setting, enemy, player)).to.include({
      embassy: -2,
      'right-of-passage': -5,
      trade: -1,
    });
    expect(causes(setting, player, enemy)).to.include({
      'right-of-passage': -5,
      trade: -1,
    });
    expect(causes(setting, player, enemy)).not.to.have.property('embassy');
  });

  it('should be held against whoever breaks it off, the more with an army inside', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, at, addCity } = setting,
      grant = (): Agreement =>
        agree(setting, new RightOfPassageTerm(enemy, player));

    addCity(enemy, 12, 5);
    breakOff(game, grant(), player);
    expect(causes(setting, enemy, player)['broke-passage']).to.equal(4);

    new Warrior(null, player, at(12, 6), game.rules);
    breakOff(game, grant(), player);
    expect(causes(setting, enemy, player)['broke-passage']).to.equal(10);
    expect(causes(setting, player, enemy)).not.to.have.property(
      'broke-passage'
    );
  });
});
