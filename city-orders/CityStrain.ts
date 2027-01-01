import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
export const TURNS_A_CITIZEN = 20;

/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
export const TURNS_SWAYED = 5;

/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that every citizen adds to and every turn takes one from. And those who listened to a
 *  rival's propaganda while too few others did, all of them for the same few turns.
 */
export class CityStrain extends DataObject {
  private _city: City;
  private _drafted: number = 0;
  private _draftedOn: number = -1;
  private _draftedThen: number = 0;
  private _hurried: number = 0;
  private _swayed: number = 0;
  private _swayedTurns: number = 0;

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey(
      'city',
      'drafted',
      'draftedOn',
      'draftedThen',
      'hurried',
      'swayed',
      'swayedTurns'
    );
  }

  city(): City {
    return this._city;
  }

  drafted(): number {
    return this._drafted;
  }

  /** The turn anybody was last drafted. */
  draftedOn(): number {
    return this._draftedOn;
  }

  /** How many were drafted that turn. */
  draftedThen(): number {
    return this._draftedThen;
  }

  hurried(): number {
    return this._hurried;
  }

  /** How many a rival's propaganda won over in vain, while they're unhappy for it. None in a save from before this. */
  swayed(): number {
    return this.swayedTurns() > 0 ? this._swayed ?? 0 : 0;
  }

  /** For how many more turns they are. */
  swayedTurns(): number {
    return this._swayedTurns ?? 0;
  }

  /** Whether there is nothing left to hold against anybody. */
  isOver(): boolean {
    return this._hurried + this._drafted + this.swayedTurns() === 0;
  }

  draft(turn: number): void {
    this._draftedThen = this._draftedOn === turn ? this._draftedThen + 1 : 1;
    this._draftedOn = turn;
    this._drafted += TURNS_A_CITIZEN;
  }

  hurry(citizens: number): void {
    this._hurried += citizens * TURNS_A_CITIZEN;
  }

  /** `citizens` listened to propaganda. Another try finds many of the same people, so the most at once counts. */
  sway(citizens: number): void {
    if (citizens > 0) {
      this._swayed = Math.max(this.swayed(), citizens);
      // It happens in the rival's turn, and the owner's next takes one off before anybody is asked how they feel.
      this._swayedTurns = TURNS_SWAYED + 1;
    }
  }

  pass(): void {
    this._drafted = Math.max(0, this._drafted - 1);
    this._hurried = Math.max(0, this._hurried - 1);
    this._swayedTurns = Math.max(0, this.swayedTurns() - 1);
  }
}

export class CityStrainRegistry extends EntityRegistry<CityStrain> {
  private _byCity = this.index((strain: CityStrain): City => strain.city());

  constructor() {
    super(CityStrain);
  }

  getByCity(city: City): CityStrain | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
  forCity(city: City): CityStrain {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const strain = new CityStrain(city);

    this.register(strain);

    return strain;
  }
}

/** Saved with the game. */
export const cityStrains = defineExtension('civ3-city-orders:strain', {
  create: () => new CityStrainRegistry(),
  disposition: 'state',
});

export default CityStrain;
