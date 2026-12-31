import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import Player from '@civ-clone/core-player/Player';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What another civilization has left in a city it once held: how many of its citizens are still of that nationality,
 *  how many of those resist, how much culture it gathered there, and from when to when the city was last its own.
 */
export class Foreigners extends DataObject {
  private _citizens: number = 0;
  private _city: City;
  private _culture: number = 0;
  private _held: number = 0;
  private _lostOn: number = 0;
  private _player: Player;
  private _resisting: number = 0;

  constructor(city: City, player: Player) {
    super();

    this._city = city;
    this._player = player;

    this.addKey(
      'citizens',
      'city',
      'culture',
      'held',
      'lostOn',
      'player',
      'resisting'
    );
  }

  citizens(): number {
    return this._citizens;
  }

  city(): City {
    return this._city;
  }

  culture(): number {
    return this._culture;
  }

  /** For how many turns the city was `player`'s, when they lost it. */
  held(): number {
    return this._held;
  }

  /** The turn they lost it. */
  lostOn(): number {
    return this._lostOn;
  }

  player(): Player {
    return this._player;
  }

  resisting(): number {
    return this._resisting;
  }

  setCitizens(citizens: number): void {
    this._citizens = Math.max(0, citizens);
    this._resisting = Math.min(this._resisting, this._citizens);
  }

  setCulture(culture: number): void {
    this._culture = culture;
  }

  setLost(turn: number, held: number): void {
    this._lostOn = turn;
    this._held = held;
  }

  setResisting(resisting: number): void {
    this._resisting = Math.max(0, Math.min(resisting, this._citizens));
  }
}

export class ForeignersRegistry extends EntityRegistry<Foreigners> {
  private _byCity = this.index(
    (foreigners: Foreigners): City => foreigners.city()
  );

  constructor() {
    super(Foreigners);
  }

  getByCity(city: City): Foreigners[] {
    return this._byCity.get(city);
  }

  of(city: City, player: Player): Foreigners | null {
    return (
      this.getByCity(city).find(
        (foreigners) => foreigners.player() === player
      ) ?? null
    );
  }

  /** What `player` has in `city`, made the first time it is asked for: only to add to, as one made is saved. */
  forPlayer(city: City, player: Player): Foreigners {
    const existing = this.of(city, player);

    if (existing !== null) {
      return existing;
    }

    const foreigners = new Foreigners(city, player);

    this.register(foreigners);

    return foreigners;
  }
}

export const foreigners = defineExtension('civ3-culture:foreigners', {
  create: () => new ForeignersRegistry(),
  disposition: 'state',
});

export default Foreigners;
