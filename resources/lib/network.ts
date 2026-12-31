import { Naval } from '../../unit/Types';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { Game } from '@civ-clone/core-game';
import { atWar } from '../../diplomacy/lib/standing';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { loansOf } from '@civ-clone/base-deal-term-resource/lending';
import TradeNetwork from './tradeNetwork';

const networks = new WeakMap<Game, TradeNetwork>();

/** `game`'s trade network: one for all the rules that ask. */
export const networkOf = (game: Game): TradeNetwork => {
  const network =
    networks.get(game) ??
    new TradeNetwork(
      {
        cityImprovementRegistry: game.cityImprovements,
        cityRegistry: game.cities,
        interactionRegistry: game.interactions,
        playerResearchRegistry: game.playerResearch,
        terrainFeatureRegistry: game.terrainFeatures,
        tileImprovementRegistry: game.tileImprovements,
        turn: game.turn,
      },
      // Nobody trades by road through the land of those they are at war with.
      (player, tile) => {
        const holder = holderOf(tile);

        return (
          holder === null ||
          holder === player ||
          !atWar(
            { interactionRegistry: game.interactions } as any,
            player,
            holder
          )
        );
      },
      // Nor by water past a ship of theirs, or of the barbarians.
      (player) =>
        new Set(
          game.units
            .filter(
              (unit) =>
                unit instanceof Naval &&
                !unit.destroyed() &&
                unit.player() !== player &&
                unit.tile().isWater() &&
                (isBarbarian(unit.player()) ||
                  atWar(
                    { interactionRegistry: game.interactions } as any,
                    player,
                    unit.player()
                  ))
            )
            .map((unit) => unit.tile())
        ),
      (player) => loansOf(game, player)
    );

  networks.set(game, network);

  return network;
};

export default networkOf;
