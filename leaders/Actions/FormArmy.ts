import Action from '@civ-clone/core-unit/Action';
import { ArmyUnit } from '../../unit/Units';
import City from '@civ-clone/core-city/City';
import Unit from '@civ-clone/core-unit/Unit';

/** A military leader becomes an army, with nobody in it yet, of the city they are in. */
export class FormArmy extends Action {
  private _city: City;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    city: City,
    ruleRegistry: ConstructorParameters<typeof Action>[3]
  ) {
    super(from, to, unit, ruleRegistry);

    this._city = city;
  }

  // `Action.forUnit` would put the `RuleRegistry` where the `City` goes.
  forUnit(unit: Unit): FormArmy {
    return new FormArmy(
      this.from(),
      this.to(),
      unit,
      this._city,
      this.ruleRegistry()
    );
  }

  perform(): void {
    const leader = this.unit();

    new ArmyUnit(
      this._city,
      leader.player(),
      leader.tile(),
      this.ruleRegistry()
    );
    leader.destroy();
  }
}

export default FormArmy;
