import {
  DESPOTISM_PENALTY,
  TRADE_BONUS,
  despotismPenalty,
  governmentTileYieldTypes,
  tradeBonus,
} from '../../lib/governmentTileYield';
import { Food, Production, Trade } from '../../Yields';
import {
  PlayerGovernmentRegistry,
  instance as playerGovernmentRegistryInstance,
} from '@civ-clone/core-government/PlayerGovernmentRegistry';
import {
  TileImprovementRegistry,
  instance as tileImprovementRegistryInstance,
} from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import Criterion from '@civ-clone/core-rule/Criterion';
import Description from '@civ-clone/core-rule/Description';
import Effect from '@civ-clone/core-rule/Effect';
import { High, Low, Normal } from '@civ-clone/core-rule/Priorities';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import PlayerGovernment from '@civ-clone/core-government/PlayerGovernment';
import { Desert } from '../../Terrains';
import { Irrigation, Pollution } from '../../TileImprovements';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-world/Rules/YieldModifier';
import hasCivilizationTrait from '../../../civilization/lib/hasCivilizationTrait';

const playerGovernment = (
  player: Player | null,
  playerGovernmentRegistry: PlayerGovernmentRegistry
): PlayerGovernment | null => {
  if (player === null) {
    return null;
  }

  try {
    return playerGovernmentRegistry.getByPlayer(player);
  } catch (e) {
    // A player with no government yet, such as one being set up.
    if (
      e instanceof TypeError &&
      e.message.match(/Wrong number of PlayerGovernments/)
    ) {
      return null;
    }

    throw e;
  }
};

export const getRules: (
  tileImprovementRegistry?: TileImprovementRegistry,
  playerGovernmentRegistry?: PlayerGovernmentRegistry
) => YieldModifier[] = (
  tileImprovementRegistry: TileImprovementRegistry = tileImprovementRegistryInstance,
  playerGovernmentRegistry: PlayerGovernmentRegistry = playerGovernmentRegistryInstance
) => [
  // Irrigated Desert feeds an Agricultural civilization better, before what its government takes off.
  new YieldModifier(
    'civ3-world:tile/yield-modifier/agricultural-desert',
    new High(),
    new Criterion(
      (tile: Tile, player: Player | null): boolean =>
        tile.terrain() instanceof Desert &&
        player !== null &&
        hasCivilizationTrait(player, 'agricultural') &&
        tileImprovementRegistry
          .getByTile(tile)
          .some((improvement) => improvement instanceof Irrigation)
    ),
    new Effect((tile: Tile, player: Player | null, yields: Yield[]): void => {
      yields.push(new Food(1, Irrigation.name));
    })
  ),
  ...(
    [
      [
        DESPOTISM_PENALTY,
        (YieldType, value, government) => despotismPenalty(value, government),
      ],
      [TRADE_BONUS, tradeBonus],
    ] as [
      string,
      (
        YieldType: typeof Yield,
        value: number,
        government: PlayerGovernment | null
      ) => number
    ][]
  ).flatMap(([provider, step]): YieldModifier[] =>
    governmentTileYieldTypes.map(
      (YieldType: typeof Yield): YieldModifier =>
        new YieldModifier(
          new Normal(),
          new Effect(
            (tile: Tile, player: Player | null, yields: Yield[]): void => {
              const currentTotal = yields
                  .filter((tileYield) => tileYield instanceof YieldType)
                  .reduce((total, tileYield) => total + tileYield.value(), 0),
                adjusted = step(
                  YieldType,
                  currentTotal,
                  playerGovernment(player, playerGovernmentRegistry)
                );

              if (adjusted === currentTotal) {
                return;
              }

              yields.push(new YieldType(adjusted - currentTotal, provider));
            }
          )
        )
    )
  ),

  // Pollution takes one off each of a tile's food, shields and commerce, after everything else.
  ...([Food, Production, Trade] as (typeof Yield)[]).map(
    (YieldType: typeof Yield): YieldModifier =>
      new YieldModifier(
        new Low(),
        new Criterion((tile: Tile): boolean =>
          tileImprovementRegistry
            .getByTile(tile)
            .some(
              (improvement: TileImprovement): boolean =>
                improvement instanceof Pollution
            )
        ),
        new Effect(
          (tile: Tile, player: Player | null, yields: Yield[]): void => {
            const currentTotal = yields
              .filter((tileYield) => tileYield instanceof YieldType)
              .reduce((total, tileYield) => total + tileYield.value(), 0);

            if (currentTotal > 0) {
              yields.push(new YieldType(-1, Pollution.name));
            }
          }
        ),
        // What it does, for the Civilopedia.
        new Description({
          type: 'tile_yield',
          subject: Pollution,
          yield: YieldType,
          value: -1,
        })
      )
  ),
];

export default getRules;
