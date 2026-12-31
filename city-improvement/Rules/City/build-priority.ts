import {
  Airport,
  Aqueduct,
  Bank,
  Barracks,
  Cathedral,
  CityWalls,
  CoalPlant,
  Colosseum,
  CommercialDock,
  Courthouse,
  Factory,
  Granary,
  Harbour,
  Hospital,
  HydroPlant,
  Library,
  ManufacturingPlant,
  Marketplace,
  NuclearPlant,
  OffshorePlatform,
  PoliceStation,
  ResearchLab,
  SolarPlant,
  StockExchange,
  Temple,
  University,
} from '../../CityImprovements';
import {
  Corruption,
  Food,
  Gold,
  Luxuries,
  Production,
  Research,
  Unhappiness,
} from '../../../city/Yields';
import {
  CityNeeds,
  buildPriorityRules,
} from '@civ-clone/base-city-improvement-rules/lib/buildPriority';
import { CITY, TOWN } from '../../../city/lib/size';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { Game } from '@civ-clone/core-game';
import { upkeep } from './cost';

type Need = [typeof CityImprovement, (needs: CityNeeds) => number];

const nearing =
  (limit: number) =>
  ({ food, size }: CityNeeds): number =>
    size >= limit - 1 ? 4 + size - limit + (food >= 4 ? 2 : 0) : 0;

/**
 * How much a city wants each building, before what it costs to keep, from 0 (not at all): rules of thumb, not the
 *  original's, whose computer players choose by weights of their own.
 */
export const needs: Need[] = [
  // Culture holds a border, so a Temple comes early whatever the citizens think.
  [
    Temple,
    ({ size, unhappy }) =>
      unhappy > 0 ? 2 + unhappy * 2 : size >= 2 ? 1.5 : 1,
  ],
  [Granary, ({ food, size }) => (size <= TOWN && food >= 2 ? 1.5 : 0)],
  [Library, ({ research }) => 0.6 + research * 0.5],
  [Aqueduct, nearing(TOWN)],
  [Hospital, nearing(CITY)],
  [Marketplace, ({ gold, luxuries }) => (gold + luxuries) * 0.5],
  [Colosseum, ({ unhappy }) => Math.max(0, unhappy - 1) * 2],
  [Cathedral, ({ unhappy }) => 0.3 + Math.max(0, unhappy - 1) * 2],
  [University, ({ research }) => 0.3 + research * 0.4],
  [Bank, ({ gold }) => gold * 0.3],
  [ResearchLab, ({ research }) => research * 0.25],
  [StockExchange, ({ gold }) => gold * 0.2],
  [Courthouse, ({ corruption }) => (corruption >= 3 ? corruption * 0.5 : 0)],
  [
    PoliceStation,
    ({ corruption }) => (corruption >= 6 ? corruption * 0.25 : 0),
  ],
  [Harbour, ({ food, size }) => (food <= 2 && size >= 3 ? 2.5 : 1)],
  [CommercialDock, ({ size }) => (size > TOWN ? 0.8 : 0)],
  [OffshorePlatform, ({ size }) => (size > TOWN ? 0.5 : 0)],
  [Airport, ({ size }) => (size > CITY ? 0.2 : 0)],
  [Factory, ({ production }) => (production >= 8 ? production * 0.25 : 0)],
];

export const everyday = 0.1;
export const warPriority = 100;

export const getRules = (
  game: Pick<
    Game,
    | 'cities'
    | 'cityGrowth'
    | 'cityImprovements'
    | 'interactions'
    | 'playerResearch'
    | 'units'
  >
): BuildPriority[] =>
  buildPriorityRules(
    'civ3-city-improvement',
    {
      needs,
      everydayImprovements: [
        Bank,
        Courthouse,
        Granary,
        Marketplace,
        University,
      ],
      everyday,
      withFactory: [
        [ManufacturingPlant, 0.2],
        [HydroPlant, 0.2],
        [CoalPlant, 0.15],
        [NuclearPlant, 0.15],
        [SolarPlant, 0.15],
      ],
      factories: [Factory],
      forWar: [Barracks, CityWalls],
      warPriority,
    },
    { Corruption, Food, Gold, Luxuries, Production, Research, Unhappiness },
    (Building, player) => upkeep(Building, player, game),
    {
      cityGrowthRegistry: game.cityGrowth,
      cityImprovementRegistry: game.cityImprovements,
      interactionRegistry: game.interactions,
      cityRegistry: game.cities,
      unitRegistry: game.units,
    }
  );

export default getRules;
