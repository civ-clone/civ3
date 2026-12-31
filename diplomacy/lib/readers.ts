import { mood, nukes, republican } from './standing';
import { AttitudeLevel, attitudeLevel } from './attitude';
import Dependencies from './Dependencies';
import Player from '@civ-clone/core-player/Player';
import Readers from '@civ-clone/base-diplomacy/lib/Readers';
import isHuman from '../../difficulty/isHuman';
import { levelOf } from '../../difficulty/level';

const moods: Record<AttitudeLevel, number> = {
  gracious: -2,
  polite: -1,
  cautious: 0,
  annoyed: 1,
  furious: 2,
};

// What `base-diplomacy` reads about Civilization's content: the human, Nuclear units, Aggressive and Friendly leaders,
//  the Republic's and Democracy's Senate, and the difficulty level.
//
// Its mood is how it feels about `toward`, where that's known: the colder, the readier to fight, as an aggressive leader
//  is in Civ1.
export const readers = (
  dependencies: Dependencies,
  toward: Player | null = null
): Readers => ({
  isHuman: (player: Player): boolean =>
    isHuman(player, dependencies.clientRegistry),
  nuclear: (player: Player): number => nukes(dependencies, player),
  mood: (player: Player): number =>
    toward === null || dependencies.attitude === undefined
      ? mood(dependencies, player)
      : moods[attitudeLevel(dependencies.attitude(player, toward))],
  hasSenate: (player: Player): boolean => republican(dependencies, player),
  level: (): number => levelOf(dependencies.gameDifficultyRegistry),
});

export default readers;
