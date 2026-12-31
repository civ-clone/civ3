import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export type OrderType = new (...args: any[]) => Action;
/** Gives `unit` an order, and says whether it changed anything: one that did nothing would be given again and again. */
export declare const order: (unit: Unit, to: Tile, Type: OrderType) => boolean;
/** Sends `unit` to `to`. Nobody is offered a journey to the next tile, only the step. */
export declare const goTo: (unit: Unit, to: Tile) => boolean;
