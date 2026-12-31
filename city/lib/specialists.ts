import {
  CivilEngineer,
  Entertainer,
  Policeman,
  Scientist,
  TaxCollector,
} from '../Specialists';
import { Gold, Luxuries, Research } from '../Yields';
import { Nationalism, ReplaceableParts } from '../../science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Specialist from '@civ-clone/core-city/Specialist';
import Yield from '@civ-clone/core-yield/Yield';

export interface SpecialistEntry {
  specialist: typeof Specialist;
  /** The advance its player needs. */
  advance?: typeof Advance;
  /** What it gives, whatever the city is doing. */
  gives?: [YieldType: new (value: number, provider: string) => Yield, number];
  /** How much commerce it wins back from corruption, and as many shields from waste. */
  recovers?: number;
  /** The shields it adds to a building or a Wonder. */
  builds?: number;
}

/** Every kind of specialist, in the order a player goes through them. The first is what a citizen taken off a tile becomes. */
export const specialistTable: SpecialistEntry[] = [
  { specialist: Entertainer, gives: [Luxuries, 1] },
  { specialist: TaxCollector, gives: [Gold, 2] },
  { specialist: Scientist, gives: [Research, 3] },
  { specialist: Policeman, advance: Nationalism, recovers: 1 },
  { specialist: CivilEngineer, advance: ReplaceableParts, builds: 2 },
];

/** How many of `city`'s specialists are of a kind. */
export const countOf = (
  city: City,
  SpecialistType: typeof Specialist,
  { specialists }: Pick<Game, 'specialists'>
): number =>
  specialists
    .getByCity(city)
    .filter((specialist) => specialist instanceof SpecialistType).length;

/** What `city`'s specialists add up to in `what`. */
export const totalOf = (
  city: City,
  what: 'recovers' | 'builds',
  game: Pick<Game, 'specialists'>
): number =>
  specialistTable.reduce(
    (total, entry) =>
      entry[what] === undefined
        ? total
        : total + entry[what]! * countOf(city, entry.specialist, game),
    0
  );
