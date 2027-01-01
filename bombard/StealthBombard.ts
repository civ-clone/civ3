import { aiming, pickTarget, stealthTargets } from './lib/stealth';
import Bombard from './Bombard';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** Bombs the one of a stack that is picked, and nobody else. */
export class StealthBombard extends Bombard {
  static readonly transient = ['_game'];
  private _game: Game;

  constructor(from: Tile, to: Tile, unit: Unit, game: Game) {
    super(from, to, unit, game.rules);

    this._game = game;
  }

  forUnit(unit: Unit): StealthBombard {
    return new StealthBombard(this.from(), this.to(), unit, this._game);
  }

  targets(): Unit[] {
    return stealthTargets(this.unit(), this.to(), this._game);
  }

  /** `choice` is the name of the type of unit to aim at. */
  perform(choice?: unknown): void {
    aiming(this.unit(), pickTarget(this.targets(), choice), () =>
      super.perform()
    );
  }
}

export default StealthBombard;
