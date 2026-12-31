import {
  Anarchy,
  Communism,
  Democracy,
  Despotism,
  Fascism,
  Feudalism,
  Monarchy,
  Republic,
} from '../Governments';

/** The order each row and column below is in: the rules file's. */
const governments: unknown[] = [
  Anarchy,
  Despotism,
  Monarchy,
  Communism,
  Republic,
  Democracy,
  Fascism,
  Feudalism,
];

type Relations = readonly (readonly number[])[];

/** How well each government's propaganda goes down with the people of each, in percent. */
const appeal: Relations = [
  [0, 0, 0, 0, 0, 0, 0, 0],
  [15, 0, -10, -15, -20, -30, 0, 0],
  [20, 15, 0, -5, -10, -25, 0, 0],
  [25, 20, 5, 0, -10, -20, 0, 0],
  [30, 25, 10, 8, 0, -5, 0, 0],
  [35, 30, 20, 10, 5, 0, 0, 0],
  [0, 0, -5, -20, -10, -10, 0, 0],
  [20, 15, 0, -10, -10, -20, -25, 0],
];

/** How much readier the people of each are to resist each that takes their city, in percent. */
const resistance: Relations = [
  [0, 5, 5, 5, 5, 5, 0, 0],
  [-5, 0, 5, 5, 5, 5, 0, 0],
  [-5, -5, 0, 5, 5, 5, 0, 0],
  [-5, -5, -5, 0, -5, 5, 0, 0],
  [-5, -5, 5, 5, 0, 5, 0, 0],
  [-5, -5, -5, 5, -5, 0, 0, 0],
  [-5, -5, 0, -10, -5, -5, 0, 0],
  [-5, -5, 5, 5, 0, 0, 5, 0],
];

const between =
  (relations: Relations) =>
  (ours: unknown, theirs: unknown): number =>
    relations[governments.indexOf(ours)]?.[governments.indexOf(theirs)] ?? 0;

/** What our government, `ours`, adds to the chance that our propaganda wins over people used to `theirs`. */
export const appealTo = between(appeal);

/** What our government, `ours`, adds to the chance that people used to `theirs` resist us. */
export const resistanceTo = between(resistance);
