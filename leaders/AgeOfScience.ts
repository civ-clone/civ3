import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** How long one lasts, in turns, and what it adds to its player's research, in percent. */
export const AGE_OF_SCIENCE_TURNS = 20;
export const AGE_OF_SCIENCE_PERCENT = 25;

/** The age a scientific leader starts for their own people. */
export class AgeOfScience extends DataObject {
  private _player: Player;
  private _turnsLeft: number = AGE_OF_SCIENCE_TURNS;

  constructor(player: Player) {
    super();

    this._player = player;

    this.addKey('player', 'turnsLeft');
  }

  player(): Player {
    return this._player;
  }

  turnsLeft(): number {
    return this._turnsLeft;
  }

  pass(): void {
    this._turnsLeft--;
  }
}

export class AgeOfScienceRegistry extends EntityRegistry<AgeOfScience> {
  private _byPlayer = this.index((age: AgeOfScience): Player => age.player());

  constructor() {
    super(AgeOfScience);
  }

  getByPlayer(player: Player): AgeOfScience | null {
    return this._byPlayer.get(player)[0] ?? null;
  }
}

/** Saved with the game. */
export const agesOfScience = defineExtension('civ3-leaders:age-of-science', {
  create: () => new AgeOfScienceRegistry(),
  disposition: 'state',
});

export default AgeOfScience;
