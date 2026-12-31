import { expect } from 'chai';
import '../index';
import BarbarianCamp from '../barbarians/BarbarianCamp';
import { allBuildings } from '../city-improvement/lib/buildings';
import { defaultGame } from '@civ-clone/core-game';
import { registerClasses } from '@civ-clone/core-save-game/registerClasses';
import { unitTable } from '../unit/unitTable';
import { instance as advances } from '@civ-clone/core-science/AdvanceRegistry';
import { instance as requirements } from '@civ-clone/core-requirement/RequirementRegistry';
import { instance as rules } from '@civ-clone/core-rule/RuleRegistry';

describe('civ3', () => {
  it('loads, with no rule of another edition', () => {
    expect(
      rules
        .entries()
        .map((rule) => rule.id())
        .filter((id: string) => /^civ[12]-/.test(id))
    ).to.deep.equal([]);
  });

  it('can load a save with any of its units and buildings in it', () => {
    registerClasses(defaultGame, { collisions: [] });

    [
      BarbarianCamp,
      ...unitTable.map(({ unit }) => unit),
      ...allBuildings.map(({ building }) => building),
    ].forEach((Class) =>
      expect(
        defaultGame.classes.get((Class as any).type ?? Class.name),
        Class.name
      ).to.equal(Class)
    );
  });

  it('needs only advances that are in the game', () => {
    const known = advances.entries();

    requirements
      .entries()
      .filter(({ relation }) => relation === 'requires')
      .filter(({ subject }) => known.includes(subject as never))
      .forEach(({ id, targets }) =>
        expect(
          targets.every((target) => known.includes(target as never)),
          id
        ).to.equal(true)
      );
  });
});
