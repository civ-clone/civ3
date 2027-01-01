import { aiming, pickTarget, stealthTargets } from './lib/stealth';
import { Attack } from '@civ-clone/library-unit/Actions';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** Attacks the one of a stack that is picked, rather than whoever would defend it best. */
export class StealthAttack extends Attack {
  static readonly transient = [...Attack.transient, '_game'];
  private _game: Game;

  constructor(from: Tile, to: Tile, unit: Unit, game: Game) {
    super(from, to, unit, game.rules, game.units, game.rng);

    this._game = game;
  }

  forUnit(unit: Unit): StealthAttack {
    return new StealthAttack(this.from(), this.to(), unit, this._game);
  }

  targets(): Unit[] {
    return stealthTargets(this.unit(), this.to(), this._game);
  }

  /** `choice` is the name of the type of unit to attack. */
  perform(choice?: unknown): void {
    aiming(this.unit(), pickTarget(this.targets(), choice), () =>
      super.perform()
    );
  }
}

export default StealthAttack;
