import Action from '@civ-clone/core-unit/Action';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Unit from '@civ-clone/core-unit/Unit';
/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
export declare class FinishBuild extends Action {
  private _cityBuild;
  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    cityBuild: CityBuild,
    ruleRegistry: ConstructorParameters<typeof Action>[3]
  );
  forUnit(unit: Unit): FinishBuild;
  perform(): void;
}
export default FinishBuild;
