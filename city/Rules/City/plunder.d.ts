import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import Captured from '@civ-clone/core-city/Rules/Captured';
export declare const PLUNDER_RULE = 'civ3-city:city/captured/plunder';
export declare const plunderShare: (
  size: number,
  gold: number,
  citizens: number
) => number;
export interface PlunderDependencies {
  cityGrowthRegistry?: CityGrowthRegistry;
  cityRegistry?: CityRegistry;
  engine?: Engine;
  playerTreasuryRegistry?: PlayerTreasuryRegistry;
}
export declare const getRules: ({
  cityGrowthRegistry,
  cityRegistry,
  engine,
  playerTreasuryRegistry,
}?: PlunderDependencies) => Captured[];
export default getRules;
