import {
  CountedGame,
  countedEachTurn,
} from '@civ-clone/base-unit-orders/countedEachTurn';

export type BattlesGame = CountedGame;

/** How often each unit has attacked this turn, and how often it has won, attacked or attacking. */
export const attacks = countedEachTurn('civ3-unit:attacks'),
  wins = countedEachTurn('civ3-unit:wins');
