import { Game } from '@civ-clone/core-game';
import { atWar } from '../../diplomacy/lib/standing';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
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
      }
    );

  networks.set(game, network);

  return network;
};

export default networkOf;
