import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** Flies an aircraft to another of its player's cities, or to a ship that carries aircraft (`carrier`), for the turn. */
export declare class Rebase extends Action {
  static readonly transient: string[];
  private _carrier;
  private _transportRegistry;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry?: RuleRegistry,
    carrier?: ITransport | null,
    transportRegistry?: TransportRegistry
  );
  perform(): void;
}
export default Rebase;
