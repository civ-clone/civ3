import { Game } from '@civ-clone/core-game';
import TradeNetwork from './tradeNetwork';

const networks = new WeakMap<Game, TradeNetwork>();

/** `game`'s trade network: one for all the rules that ask. */
export const networkOf = (game: Game): TradeNetwork => {
  const network =
    networks.get(game) ??
    new TradeNetwork({
      cityImprovementRegistry: game.cityImprovements,
      cityRegistry: game.cities,
      playerResearchRegistry: game.playerResearch,
      terrainFeatureRegistry: game.terrainFeatures,
      tileImprovementRegistry: game.tileImprovements,
      turn: game.turn,
    });

  networks.set(game, network);

  return network;
};

export default networkOf;
