import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
/** A scientific leader starts an age of science for their people. */
export declare class StartAgeOfScience extends Action {
  private _game;
  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    game: Pick<Game, 'extension' | 'rules'>
  );
  forUnit(unit: Unit): StartAgeOfScience;
  perform(): void;
}
export default StartAgeOfScience;
