import AgeOfScience, { agesOfScience } from '../AgeOfScience';
import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';

/** A scientific leader starts an age of science for their people. */
export class StartAgeOfScience extends Action {
  private _game: Pick<Game, 'extension' | 'rules'>;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    game: Pick<Game, 'extension' | 'rules'>
  ) {
    super(from, to, unit, game.rules);

    this._game = game;
  }

  // `Action.forUnit` would leave out the game.
  forUnit(unit: Unit): StartAgeOfScience {
    return new StartAgeOfScience(this.from(), this.to(), unit, this._game);
  }

  perform(): void {
    this._game
      .extension(agesOfScience)
      .register(new AgeOfScience(this.unit().player()));
    this.unit().destroy();
  }
}

export default StartAgeOfScience;
