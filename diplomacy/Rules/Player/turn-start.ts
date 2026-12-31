import Dependencies from '../../lib/Dependencies';
import Effect from '@civ-clone/core-rule/Effect';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Engine } from '@civ-clone/core-engine/Engine';
import callToWar from '../../lib/warCall';
import contactMaker from '../../lib/contact';
import dropShamPeace from '@civ-clone/base-diplomacy/lib/shamPeace';

export const getRules = (
  dependencies: Dependencies,
  random: () => number,
  engine: Engine | null = null
): TurnStart[] => [
  new TurnStart(
    'civ3-diplomacy:player/turn-start/contact',
    new Effect((player: Player): void =>
      contactMaker(dependencies).lookRoundAll(player)
    )
  ),
  new TurnStart(
    'civ3-diplomacy:player/turn-start/drop-sham-peace',
    new Effect((player: Player): void =>
      dropShamPeace(dependencies, player, random, 1 / 3)
    )
  ),
  new TurnStart(
    'civ3-diplomacy:player/turn-start/call-to-war',
    new Effect((player: Player): void =>
      callToWar(dependencies, player).forEach((person: Player): void => {
        engine?.emit('civ3-diplomacy:audience-due', player, person);
      })
    )
  ),
];

export default getRules;
