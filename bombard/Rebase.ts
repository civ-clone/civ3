import {
  TransportRegistry,
  instance as transportRegistryInstance,
} from '@civ-clone/core-unit-transport/TransportRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** Flies an aircraft to another of its player's cities, or to a ship that carries aircraft (`carrier`), for the turn. */
export class Rebase extends Action {
  static readonly transient = ['_carrier', '_transportRegistry'];

  private _carrier: ITransport | null;
  private _transportRegistry: TransportRegistry;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry: RuleRegistry = ruleRegistryInstance,
    carrier: ITransport | null = null,
    transportRegistry: TransportRegistry = transportRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry);

    this._carrier = carrier;
    this._transportRegistry = transportRegistry;
  }

  perform(): void {
    const unit = this.unit();

    if (this._transportRegistry.hasUnit(unit)) {
      this._transportRegistry.getByUnit(unit).transport().unload(unit);
    }

    unit.setBusy();
    unit.setTile(this.to());

    if (this._carrier !== null) {
      this._carrier.stow(unit, this.from());
      unit.setBusy(new Stowed());
    }

    unit.moves().set(0);
    unit.setActive(false);

    this.ruleRegistry().process(Moved, unit, this);
  }
}

export default Rebase;
