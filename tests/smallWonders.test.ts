import { ForbiddenPalace } from '../wonder/SmallWonders';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('small Wonders', function (): void {
  this.timeout(20000);

  it('should be one to a civilization, however many of its cities were building one', async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp(),
      builds = [
        addCity(player, 5, 5),
        addCity(player, 12, 5),
        addCity(enemy, 5, 12),
      ].map((city) => {
        const build = game.cityBuilds.getByCity(city);

        build.build(ForbiddenPalace as any);
        build.progress().set(50);

        return build;
      }),
      [first, second, theirs] = builds;

    first.progress().set(first.cost().value());
    first.check();

    expect(
      game.cityImprovements
        .getByCity(first.city())
        .some((improvement) => improvement instanceof ForbiddenPalace)
    ).to.equal(true);
    // What the other had gathered is kept for whatever it builds instead.
    expect([second.building(), second.progress().value()]).to.eql([null, 50]);
    expect(theirs.building()?.item() === (ForbiddenPalace as any)).to.equal(
      true
    );
  });
});
