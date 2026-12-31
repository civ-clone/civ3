import City from '@civ-clone/core-city/City';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import { Game } from '@civ-clone/core-game';
export type PollutionGame = Pick<
  Game,
  'cityGrowth' | 'cityImprovements' | 'landMasses' | 'playerResearch'
>;
/**
 * A city's pollution, which is also the chance in a hundred, each turn, of one of its tiles being polluted: a point
 *  for each citizen past a city's size, and its buildings' own. A Mass Transit System leaves the first at 1 at most, and a
 *  Recycling Center the second.
 */
export declare const pollution: (city: City, game: PollutionGame) => number;
export declare const pollutionDescriptions: () => EffectDescription[];
export default pollution;
