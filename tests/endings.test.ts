import { CITY_CULTURE, electedBy, voteOf } from '../game-end/lib/victory';
import OnePartLayout from '../spaceship/OnePartLayout';
import { chancesAt } from '../goody-hut/villageTable';
import { drawFrom } from '../goody-hut/Rules/GoodyHut/discovered';
import { expect } from 'chai';
import { partTable } from '../spaceship/partTable';
import { worldSizes } from '../world/lib/worldSize';

const player = (name: string): any => ({ name });

describe('elections', (): void => {
  it('should be won only with more than half of every vote', (): void => {
    const [rome, greece] = [player('Rome'), player('Greece')];

    expect(electedBy([rome, rome, greece, null])).to.equal(null);
    expect(electedBy([rome, rome, rome, greece])).to.equal(rome);
    expect(electedBy([null, null])).to.equal(null);
  });

  it('should have a candidate vote for itself', (): void => {
    const rome = player('Rome');

    expect(voteOf(rome, [player('Greece'), rome], {} as any)).to.equal(rome);
  });
});

describe('spaceship', (): void => {
  it('should be ten parts, each with a place of its own', (): void => {
    expect(partTable.length).to.equal(10);
    expect(new Set(partTable.map((entry) => entry.part)).size).to.equal(10);
    expect(OnePartLayout).to.be.a('function');
  });
});

describe('culture', (): void => {
  it('should need more of an empire the larger the world', (): void => {
    expect(CITY_CULTURE).to.equal(20000);
    expect(worldSizes.map((size) => size.cultureToWin)).to.eql([
      60000, 80000, 100000, 130000, 160000,
    ]);
  });
});

describe('villages', (): void => {
  it('should add up to 100 at every level', (): void => {
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((level) =>
      expect(
        Object.values(chancesAt(level, false)).reduce((a, b) => a! + b!, 0)
      ).to.equal(100)
    );
  });

  it('should hold no barbarians for an Expansionist civilization, and what the level below does', (): void => {
    expect(chancesAt(3, true)).to.eql({
      ...chancesAt(2, false),
      barbarians: 0,
    });
    expect(chancesAt(0, true).abandoned).to.equal(5);
  });

  it('should draw each as often as its chance says', (): void => {
    const chance = (item: string): number => ({ a: 1, b: 3, c: 0 }[item] ?? 0);

    expect(drawFrom(['a', 'b', 'c'], chance, () => 0.2)).to.equal('a');
    expect(drawFrom(['a', 'b', 'c'], chance, () => 0.25)).to.equal('b');
    expect(drawFrom(['a', 'b', 'c'], chance, () => 0.999)).to.equal('b');
    expect(drawFrom(['c'], chance, () => 0.5)).to.equal(null);
  });
});
