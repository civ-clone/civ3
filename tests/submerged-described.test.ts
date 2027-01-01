import { NuclearSubmarine, Submarine } from '../unit/Units';
import describedUnit from '../unit/lib/describedUnit';
import { expect } from 'chai';
import { unitTable } from '../unit/unitTable';

describe('a submarine’s page', (): void => {
  it('should say that it’s hidden, and no other unit’s should', (): void => {
    expect(
      unitTable
        .filter((entry) =>
          describedUnit(entry).some(({ type }) => type === 'submerged')
        )
        .map(({ unit }) => unit)
    ).to.have.members([NuclearSubmarine, Submarine]);
  });
});
