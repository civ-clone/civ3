import * as Units from '../unit/Units';
import { Ocean, Sea } from '../world/Terrains';
import { Philosophy } from '../science/Advances';
import ResearchTime from '../science/ResearchTime';
import ScoreHistory from '../score/ScoreHistory';
import { advanceTable } from '../science/advanceTable';
import { cityTurns } from '../government/Rules/Player/anarchy-duration';
import { civilizationTable } from '../civilization/civilizationTable';
import { buildableBy, isWaiting } from '../unit/lib/civilizationUnits';
import { eraWith, requiredToLeave } from '../science/lib/era';
import { expect } from 'chai';
import { mightSink } from '../unit/Rules/Player/turnEnd';
import { traitsOf } from '../unit/Rules/Unit/traits';
import { unitEntry } from '../unit/unitTable';
import Detonates from '@civ-clone/base-unit-trait-detonates/Detonates';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';

const at = (UnitType: any, TerrainType: any): any => {
  const unit = Object.create(UnitType.prototype);

  unit.tile = () => ({ terrain: () => new TerrainType() });

  return unit;
};

describe('units', (): void => {
  it('should have only its nuclear weapons go off', (): void => {
    expect(traitsOf(unitEntry(Units.CruiseMissile)!)).not.to.include(Detonates);
    expect(traitsOf(unitEntry(Units.Nuclear)!)).to.include(Detonates);
  });

  it('should never have artillery take a city', (): void => {
    expect(traitsOf(unitEntry(Units.Catapult)!)).to.include(NonCombatant);
    expect(traitsOf(unitEntry(Units.Archer)!)).not.to.include(NonCombatant);
  });

  it('should have nobody build what does nothing yet', (): void => {
    [Units.Catapult, Units.Bomber, Units.Fighter, Units.CruiseMissile].forEach(
      (UnitType) => expect(isWaiting(unitEntry(UnitType)!)).to.equal(true)
    );
    [Units.Archer, Units.Settlers, Units.Galley, Units.Battleship].forEach(
      (UnitType) => expect(isWaiting(unitEntry(UnitType)!)).to.equal(false)
    );
  });

  it('should have Scouts built only by the Expansionist', (): void => {
    civilizationTable.forEach(({ civilization, traits }) =>
      expect(
        buildableBy(Units.Scout, civilization) ||
          buildableBy(Units.ChasquiScout, civilization)
      ).to.equal(traits.includes('expansionist'))
    );
  });
});

describe('ships', (): void => {
  it('should be in danger where they were not made for', (): void => {
    expect(mightSink(at(Units.Galley, Sea), false)).to.equal(true);
    expect(mightSink(at(Units.Galley, Sea), true)).to.equal(false);
    expect(mightSink(at(Units.Galley, Ocean), true)).to.equal(true);
    expect(mightSink(at(Units.Caravel, Sea), false)).to.equal(false);
    expect(mightSink(at(Units.Caravel, Ocean), false)).to.equal(true);
    expect(mightSink(at(Units.Battleship, Ocean), false)).to.equal(false);
  });
});

describe('Anarchy', (): void => {
  it('should last longer the more cities there are, up to 3 turns', (): void => {
    expect([0, 5, 6, 12, 18, 60].map((cities) => cityTurns(cities, 18))).to.eql(
      [0, 0, 1, 2, 3, 3]
    );
  });
});

describe('eras', (): void => {
  it('should begin once every advance needed is known', (): void => {
    const needed = requiredToLeave(0);

    expect(needed).to.include(Philosophy);
    expect(eraWith([])).to.equal(0);
    expect(eraWith(needed.slice(1))).to.equal(0);
    expect(eraWith(needed)).to.equal(1);
    expect(eraWith(advanceTable.map(({ advance }) => advance))).to.equal(3);
  });
});

describe('a score', (): void => {
  it('should be the average of the turns so far', (): void => {
    const history = new ScoreHistory({} as any);

    expect(history.average('land')).to.equal(null);
    [10, 20, 33].forEach((land) => history.record({ land }));
    expect(history.average('land')).to.equal(21);
  });
});

describe('research', (): void => {
  it('should not start afresh on what is being learnt already', (): void => {
    const time = new ResearchTime({} as any);

    expect(time.start(Philosophy)).to.equal(true);
    time.pass();
    expect(time.start(Philosophy)).to.equal(false);
    expect(time.turns()).to.equal(1);
    expect(time.subject()).to.equal('Philosophy');
  });
});
