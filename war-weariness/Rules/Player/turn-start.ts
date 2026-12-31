import { FALLS_AT, POINTS, afterTurn, levelOf } from '../../lib/points';
import {
  pendingRevolution,
  revolution,
} from '../../../government/lib/revolution';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { atWar } from '../../../diplomacy/lib/standing';
import governmentOf from '../../../government/lib/governmentOf';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '../../../difficulty/isHuman';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';
import { warWeariness } from '../../WarWeariness';

/** Each turn, wars wear on, or wear off, and one that a Democracy has had enough of brings it down. */
export const getRules = (game: Game): TurnStart[] => {
  const abroad = (player: Player, rival: Player): boolean =>
    game.units
      .getByPlayer(player)
      .some(
        (unit) => game.extension(tileOwners).ownerOf(unit.tile()) === rival
      );

  return [
    new TurnStart(
      'civ3-war-weariness:player/turn-start/points',
      // Before the cities are looked at for unhappiness.
      new High(),
      new Effect((player: Player): void => {
        const wars = game.extension(warWeariness);

        // Being on a rival's land counts from the first turn of it, before anything else has happened in the war.
        if (isHuman(player, game.clients)) {
          game.players
            .filter(
              (rival) =>
                rival !== player &&
                !isBarbarian(rival) &&
                atWar(
                  { interactionRegistry: game.interactions } as any,
                  player,
                  rival
                ) &&
                abroad(player, rival)
            )
            .forEach((rival) => wars.between(player, rival));
        }

        wars.getByPlayer(player).forEach((war) => {
          const rival = war.rival(),
            atPeace = !atWar(
              { interactionRegistry: game.interactions } as any,
              player,
              rival
            ),
            invading = abroad(player, rival);

          war.set(
            afterTurn(
              war.points(),
              !invading && !abroad(rival, player),
              atPeace
            ) + (invading && !atPeace ? POINTS.abroad : 0)
          );

          if (atPeace && war.points() === 0) {
            wars.unregister(war);
          }
        });

        const playerGovernment = game.playerGovernments.getByPlayer(player);

        if (
          governmentOf(player, game).warWeariness === 'high' &&
          wars
            .getByPlayer(player)
            .some((war) => levelOf(war.points()) >= FALLS_AT) &&
          pendingRevolution(playerGovernment, game.pendingEffects) === null
        ) {
          revolution(
            playerGovernment,
            game.pendingEffects,
            game.rules,
            game.turn,
            'civil-disorder'
          );
          game.engine.emit('player:government:war-weary', player);
        }
      })
    ),
  ];
};

export default getRules;
