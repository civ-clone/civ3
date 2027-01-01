import { AttitudeGame } from '../../diplomacy/lib/attitude';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Wonder from '@civ-clone/core-wonder/Wonder';
export type VictoryGame = AttitudeGame &
  Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'extension'
    | 'interactions'
    | 'landMasses'
    | 'players'
    | 'playerWorlds'
    | 'rules'
    | 'wonders'
  >;
/** How much of the world's land, and of its people, a civilization needs to dominate it. */
export declare const DOMINATION = 0.66;
/** The culture with which a single city wins. */
export declare const CITY_CULTURE = 20000;
/** How much of the land, or of the people, has a civilization stand for election. */
export declare const STANDS_WITH = 0.25;
/** The turns from when one election is called to when another may be, and from when their founder would rather not. */
export declare const TURNS_BETWEEN_ELECTIONS = 11;
export declare const TURNS_AFTER_DECLINING = 20;
/**
 * The civilizations still in the game that could win it, and vote. One an add-on keeps out of it (`CountsForConquest`), as
 *  a city state, does neither.
 */
export declare const contenders: (
  game: Pick<Game, 'players' | 'playerWorlds' | 'rules'>
) => Player[];
/** The shares of the world's land and of its people that are `player`'s. */
export declare const sharesOf: (
  player: Player,
  game: VictoryGame
) => [land: number, people: number];
export declare const dominates: (player: Player, game: VictoryGame) => boolean;
/** Whether a city of `player`'s, or all of them together, has the culture to win. */
export declare const winsByCulture: (
  player: Player,
  game: VictoryGame
) => boolean;
/**
 * Who stands for election: `host`, who founded the United Nations, and whoever has a quarter of the land or of the people; with
 *  one alone, whoever else has the most people too.
 */
export declare const candidates: (host: Player, game: VictoryGame) => Player[];
/**
 * Whom `voter` votes for: itself if it stands, or whichever it thinks the best of, if it's at least polite to them and not
 *  at war with them; between two it thinks as well of, whoever has the most culture. Nobody, if there's none such. Nor a
 *  person who isn't standing, whose mind isn't the game's to make up: whoever they've said, or nobody.
 */
export declare const voteOf: (
  voter: Player,
  standing: Player[],
  game: VictoryGame,
  turn?: number | null
) => Player | null;
/** Who `votes` elect: whoever has more than half of all there could be. */
export declare const electedBy: (votes: (Player | null)[]) => Player | null;
/** The United Nations, while they stand. */
export declare const unitedNationsIn: ({
  wonders,
}: Pick<Game, 'wonders'>) => Wonder | null;
/** Who stands for election on `turn`: nobody, when none was called for then or the United Nations are lost. */
export declare const standingOn: (turn: number, game: VictoryGame) => Player[];
/** Every vote cast on a turn the United Nations vote, `null` for one for nobody: none at all, when they don't. */
export declare const votesOn: (
  turn: number,
  game: VictoryGame
) => (Player | null)[];
/** Who the United Nations elect, on a turn they vote: `null` when nobody is, or there's no vote. */
export declare const elected: (
  turn: number,
  game: VictoryGame
) => Player | null;
