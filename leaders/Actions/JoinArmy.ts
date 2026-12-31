import Action from '@civ-clone/core-unit/Action';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { join } from '../../unit/lib/army';

/** A unit becomes one of an army on its tile, for good. */
export class JoinArmy extends Action {
  private _army: Unit;
  private _game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    army: Unit,
    game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>
  ) {
    super(from, to, unit, game.rules);

    this._army = army;
    this._game = game;
  }

  // `Action.forUnit` would leave out the army.
  forUnit(unit: Unit): JoinArmy {
    return new JoinArmy(this.from(), this.to(), unit, this._army, this._game);
  }

  army(): Unit {
    return this._army;
  }

  perform(): void {
    join(this.unit(), this._army, this._game);
  }
}

export default JoinArmy;
