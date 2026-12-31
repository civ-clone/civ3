import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * What a city's owner has built there themself, and in which year: only that makes culture for them, and twice as much
 *  once it is old. A city that changes hands starts afresh.
 */
export class CityHeritage extends DataObject {
  private _built: { [building: string]: number } = {};
  private _city: City;
  private _foundedOn: number;
  private _takenOn: number | null = null;

  constructor(city: City, foundedOn: number = 0) {
    super();

    this._city = city;
    this._foundedOn = foundedOn;

    this.addKey('built', 'city', 'foundedOn', 'takenOn');
  }

  /** The year `building`, by its class's name, was built here by the city's owner, or `null` if it wasn't. */
  builtIn(building: string): number | null {
    return this._built[building] ?? null;
  }

  built(): { [building: string]: number } {
    return { ...this._built };
  }

  city(): City {
    return this._city;
  }

  /** The turn the city was founded. */
  foundedOn(): number {
    return this._foundedOn;
  }

  /** The turn the city was last taken by force, or `null` if it never was. */
  takenOn(): number | null {
    return this._takenOn ?? null;
  }

  setTaken(turn: number): void {
    this._takenOn = turn;
  }

  clear(): void {
    this._built = {};
  }

  record(building: string, year: number): void {
    this._built[building] = year;
  }
}

export class CityHeritageRegistry extends EntityRegistry<CityHeritage> {
  private _byCity = this.index(
    (heritage: CityHeritage): City => heritage.city()
  );

  constructor() {
    super(CityHeritage);
  }

  getByCity(city: City): CityHeritage | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
  forCity(city: City): CityHeritage {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const heritage = new CityHeritage(city);

    this.register(heritage);

    return heritage;
  }
}

export const cityHeritages = defineExtension('civ3-culture:heritage', {
  create: () => new CityHeritageRegistry(),
  disposition: 'state',
});

export default CityHeritage;
