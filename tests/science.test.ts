import { expect } from 'chai';
import '../index';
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
