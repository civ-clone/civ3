import {
  borderLevel,
  claimedFrom,
  nextExpansion,
} from '../culture/lib/borders';
import { cultureMade } from '../culture/Rules/City/yield';
import { expect } from 'chai';
import { flipChance } from '../culture/lib/flips';
import { standingOf } from '../culture/lib/standing';

describe('borders', (): void => {
  it('should grow at 10 culture, and at ten times as much each time after', (): void => {
    expect([0, 9, 10, 99, 100, 1000, 10000, 100000].map(borderLevel)).to.eql([
      0, 0, 1, 1, 2, 3, 4, 5,
    ]);
    expect(borderLevel(10 ** 9)).to.equal(5);
    expect([0, 10, 5000, 100000].map(nextExpansion)).to.eql([
      10,
      100,
      10000,
      null,
    ]);
  });

  it('should hold 9 tiles, then 21, 37, 61, 89 and 137', (): void => {
    // Open ground without end, as far as a city's borders can tell.
    const at = (x: number, y: number): any => ({
      x: () => x,
      y: () => y,
      map: () => ({ width: () => 100, height: () => 100 }),
      getSurroundingArea: (radius: number) => ({
        entries: () =>
          Array.from({ length: (radius * 2 + 1) ** 2 }, (_, index) =>
            at(
              x - radius + (index % (radius * 2 + 1)),
              y - radius + Math.floor(index / (radius * 2 + 1))
            )
          ),
      }),
    });

    expect(
      [0, 1, 2, 3, 4, 5].map((level) => claimedFrom(at(50, 50), level).length)
    ).to.eql([9, 21, 37, 61, 89, 137]);
  });
});

describe('culture', (): void => {
  it('should be made twice over by what is a thousand years old', (): void => {
    expect(cultureMade(2, -1000, -1)).to.equal(2);
    expect(cultureMade(2, -1000, 0)).to.equal(4);
  });

  it('should set how one civilization stands to another', (): void => {
    expect(standingOf(900, 500).name).to.equal('impressed');
    expect(standingOf(1500, 500).name).to.equal('in-awe');
    expect(standingOf(200, 500).name).to.equal('disdainful');
    expect(standingOf(0, 0).name).to.equal('disdainful');
  });
});

describe('cities going over', (): void => {
  const city = {
    citizens: 0,
    resisting: 0,
    tiles: 12,
    moreCultureHere: false,
    mood: 'calm' as const,
    theirCulture: 1500,
    ourCulture: 1000,
    garrison: 2,
    toTheirCapital: 10,
    toOurCapital: 10,
  };

  it('should be as likely as its known example', (): void => {
    expect(flipChance(city)).to.be.closeTo(0.008, 0.00001);
  });

  it('should never happen with enough of a garrison', (): void => {
    expect(flipChance({ ...city, garrison: 18 })).to.equal(0);
  });

  it('should be likelier in disorder, and nearer their capital', (): void => {
    expect(flipChance({ ...city, mood: 'disorder' })).to.be.closeTo(
      0.017,
      0.00001
    );
    expect(flipChance({ ...city, toTheirCapital: 1 })).to.be.closeTo(
      0.032,
      0.00001
    );
  });
});
