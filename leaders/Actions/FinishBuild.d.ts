import { Game } from '@civ-clone/core-game';
import Action from '@civ-clone/core-unit/Action';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import Unit from '@civ-clone/core-unit/Unit';
type FinishGame = Pick<Game, 'rules' | 'strategyNotes' | 'turn'>;
/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
export declare class FinishBuild extends Action {
  private _cityBuild;
  private _game;
  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    cityBuild: CityBuild,
    game: FinishGame
  );
  forUnit(unit: Unit): FinishBuild;
  perform(): void;
}
export default FinishBuild;
