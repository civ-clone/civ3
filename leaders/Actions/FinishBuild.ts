import Action from '@civ-clone/core-unit/Action';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Production } from '../../world/Yields';
import Unit from '@civ-clone/core-unit/Unit';

/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
export class FinishBuild extends Action {
  private _cityBuild: CityBuild;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    cityBuild: CityBuild,
    ruleRegistry: ConstructorParameters<typeof Action>[3]
  ) {
    super(from, to, unit, ruleRegistry);

    this._cityBuild = cityBuild;
  }

  // `Action.forUnit` would put the `RuleRegistry` where the `CityBuild` goes.
  forUnit(unit: Unit): FinishBuild {
    return new FinishBuild(
      this.from(),
      this.to(),
      unit,
      this._cityBuild,
      this.ruleRegistry()
    );
  }

  perform(): void {
    this._cityBuild.add(
      new Production(this._cityBuild.remaining(), this.unit().constructor.name)
    );
    this.unit().destroy();
  }
}

export default FinishBuild;
