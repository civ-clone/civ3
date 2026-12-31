import { afterTurn, levelOf, percentFrom } from '../war-weariness/lib/points';
import { expect } from 'chai';

describe('war weariness', (): void => {
  it('should be felt from 31 points, and more at 61, 91 and 121', (): void => {
    expect([-5, 0, 30, 31, 60, 61, 90, 91, 120, 121].map(levelOf)).to.eql([
      0, 0, 0, 1, 1, 2, 2, 3, 3, 4,
    ]);
    expect(percentFrom(40, 'low')).to.equal(25);
    expect(percentFrom(70, 'low')).to.equal(50);
    expect(percentFrom(40, 'high')).to.equal(50);
    expect(percentFrom(200, 'none')).to.equal(0);
    expect(percentFrom(-1, 'none')).to.equal(-25);
  });

  it('should wear off in peace: 121 points are below 31 on the 19th turn, and gone on the 43rd', (): void => {
    const turns = [121];

    while (turns[turns.length - 1] > 0) {
      turns.push(afterTurn(turns[turns.length - 1], true, true));
    }

    expect(turns.slice(1, 4)).to.eql([113, 106, 99]);
    expect(turns.findIndex((points) => points < 31)).to.equal(19);
    expect(turns.length - 1).to.equal(43);
  });

  it('should not wear off below what is felt while the war goes on', (): void => {
    expect(afterTurn(40, true, false)).to.equal(39);
    expect(afterTurn(40, false, false)).to.equal(40);
    expect(afterTurn(30, true, false)).to.equal(30);
    expect(afterTurn(-30, true, true)).to.equal(-28);
    expect(afterTurn(-1, true, true)).to.equal(0);
  });
});
