import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/** For how many turns each citizen spent or drafted makes one of those left unhappy. */
export declare const TURNS_A_CITIZEN = 20;
/**
 * For how many turns those a rival's propaganda won over in vain are unhappy. Ours: players who tested the original's
 *  espionage found that they are for a while, and not for how long.
 */
export declare const TURNS_SWAYED = 5;
/**
 * What a city's people still hold against its owner: turns of unhappiness left for citizens spent on hurrying, and for
 *  those drafted, each a counter that every citizen adds to and every turn takes one from. And those who listened to a
 *  rival's propaganda while too few others did, all of them for the same few turns.
 */
export declare class CityStrain extends DataObject {
  private _city;
  private _drafted;
  private _draftedOn;
  private _draftedThen;
  private _hurried;
  private _swayed;
  private _swayedTurns;
  constructor(city: City);
  city(): City;
  drafted(): number;
  /** The turn anybody was last drafted. */
  draftedOn(): number;
  /** How many were drafted that turn. */
  draftedThen(): number;
  hurried(): number;
  /** How many a rival's propaganda won over in vain, while they're unhappy for it. None in a save from before this. */
  swayed(): number;
  /** For how many more turns they are. */
  swayedTurns(): number;
  /** Whether there is nothing left to hold against anybody. */
  isOver(): boolean;
  draft(turn: number): void;
  hurry(citizens: number): void;
  /** `citizens` listened to propaganda. Another try finds many of the same people, so the most at once counts. */
  sway(citizens: number): void;
  pass(): void;
}
export declare class CityStrainRegistry extends EntityRegistry<CityStrain> {
  private _byCity;
  constructor();
  getByCity(city: City): CityStrain | null;
  /** The city's, made the first time it is asked for: only to add to, as one made is saved. */
  forCity(city: City): CityStrain;
}
/** Saved with the game. */
export declare const cityStrains: import('@civ-clone/core-game/Extension').Extension<CityStrainRegistry>;
export default CityStrain;
