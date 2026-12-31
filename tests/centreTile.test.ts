import { centreYields } from '../city/Rules/Tile/centre';
import { expect } from 'chai';

const desert = { food: 0, shields: 1, commerce: 0 },
  grassland = { food: 2, shields: 0, commerce: 1 };

describe("a city's own tile", (): void => {
  it('should give 2 food, a shield and a commerce at least, and 4 commerce in the capital', (): void => {
    expect(centreYields(desert, 1)).to.eql([2, 1, 1]);
    expect(centreYields(grassland, 1, { capital: true })).to.eql([2, 1, 4]);
    expect(
      centreYields({ food: 4, shields: 2, commerce: 6 }, 1, { capital: true })
    ).to.eql([4, 2, 6]);
  });

  it("should give more by its owner's traits, and its size", (): void => {
    const industrious = { industrious: true },
      commercial = { commercial: true };

    expect(centreYields(desert, 6, industrious)).to.eql([2, 1, 1]);
    expect(centreYields(desert, 7, industrious)).to.eql([2, 2, 1]);
    expect(centreYields(grassland, 12, industrious)).to.eql([2, 1, 1]);
    expect(centreYields(grassland, 13, industrious)).to.eql([2, 2, 1]);
    expect(
      [6, 7, 13].map((size) => centreYields(desert, size, commercial)[2])
    ).to.eql([1, 2, 3]);
    expect(centreYields(desert, 1, { agricultural: true })[0]).to.equal(3);
    expect(centreYields(desert, 1, { seafaringPort: true })[2]).to.equal(2);
  });
});
