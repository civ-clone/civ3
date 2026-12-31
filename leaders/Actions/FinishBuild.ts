import { isBuying } from '@civ-clone/base-treasury/lib/buy';
import { Game } from '@civ-clone/core-game';
import { ScientificLeader } from '../../unit/Units';
import Wonder from '@civ-clone/core-wonder/Wonder';
import { forgetHanded, noteHanded } from '../../city-orders/lib/handed';
import Action from '@civ-clone/core-unit/Action';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import { Production } from '../../world/Yields';
import Unit from '@civ-clone/core-unit/Unit';

type FinishGame = Pick<Game, 'rules' | 'strategyNotes'>;

/** A great leader sees to it that what the city they are in builds is finished by its next turn. */
export class FinishBuild extends Action {
  private _cityBuild: CityBuild;
  private _game: FinishGame;

  constructor(
    from: ConstructorParameters<typeof Action>[0],
    to: ConstructorParameters<typeof Action>[1],
    unit: Unit,
    cityBuild: CityBuild,
    game: FinishGame
  ) {
    super(from, to, unit, game.rules);

    this._cityBuild = cityBuild;
    this._game = game;
  }

  // `Action.forUnit` would put the `RuleRegistry` where the `CityBuild` goes.
  forUnit(unit: Unit): FinishBuild {
    return new FinishBuild(
      this.from(),
      this.to(),
      unit,
      this._cityBuild,
      this._game
    );
  }

  perform(): void {
    const shields = this._cityBuild.remaining();

    // Only a scientific leader's go to a Great Wonder.
    if (!(this.unit() instanceof ScientificLeader)) {
      noteHanded(this._cityBuild, shields, this._game);
    } else if (isBuying(this._cityBuild, Wonder)) {
      // What others gave is lost to it already.
      forgetHanded(this._cityBuild, this._game);
    }

    this._cityBuild.add(new Production(shields, this.unit().constructor.name));
    this.unit().destroy();
  }
}

export default FinishBuild;
