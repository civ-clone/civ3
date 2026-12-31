import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** A unit becomes one of an army on its tile, for good. */
export declare class JoinArmy extends Action {
  private _army;
  private _game;
  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    army: Unit,
    game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
  );
  forUnit(unit: Unit): JoinArmy;
  army(): Unit;
  perform(): void;
}
export default JoinArmy;
