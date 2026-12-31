import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Unit from '@civ-clone/core-unit/Unit';
/** A military leader becomes an army, with nobody in it yet, of the city they are in. */
export declare class FormArmy extends Action {
  private _city;
  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    city: City,
    ruleRegistry: ConstructorParameters<typeof Action>[3]
  );
  forUnit(unit: Unit): FormArmy;
  perform(): void;
}
export default FormArmy;
