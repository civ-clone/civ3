import cityBuildOnce from './Rules/City/build-once';
import { hasCulture } from '../culture/lib/borders';
import cityCost from './Rules/City/cost';
import cityGrowthCost from './Rules/City/growth-cost';
import cityPlunder from './Rules/City/plunder';
import citySpecialistAvailable from './Rules/City/specialist-available';
import cityYield from './Rules/City/yield';
import centreTile from './Rules/Tile/centre';
import tileImprovementBuilt from './Rules/TileImprovement/built';
import { Game, defaultGame } from '@civ-clone/core-game';
import { CivilEngineer, Policeman } from './Specialists';
import registerAvailableSpecialists from './registerAvailableSpecialists';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import City from '@civ-clone/core-city/City';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import Structure from '../structures/Structure';
import isHuman from '../difficulty/isHuman';
import removeTradeRoutes from '@civ-clone/base-city-trade-route/lib/removeTradeRoutes';
import {
  cityRules,
  produceWithSupport,
} from '@civ-clone/base-city-lifecycle/lib/cityRules';
import { Barricade } from '../world/TileImprovements';
import { Fortress } from '../world/TileImprovements';
import { Irrigation } from '../world/TileImprovements';
import { Mine } from '../world/TileImprovements';
import { Road } from '../world/TileImprovements';
import { UnitSupportFood } from './Yields';
import { UnitSupportProduction } from './Yields';
import { activeBuildings } from '../city-improvement/lib/buildings';
import { growthLimit } from '../city-improvement/lib/growthLimit';
import { improvementsOnly } from '@civ-clone/base-city-auto-build/lib/autoBuild';
import { isInTheWay } from './lib/inTheWay';
import { isRevolt } from '../unit/lib/revolt';

export const register = (game: Game): void => {
  const shared = cityRules('civ3-city', game, {
    // Improvements and Wonders (which are improvements too), never units or anything else a city can build, such as
    //  spaceship parts.
    autoBuildable: improvementsOnly,
    isHuman: (player) => isHuman(player, game.clients),
    clearedByCity: (improvement) =>
      improvement instanceof Barricade ||
      improvement instanceof Structure ||
      improvement instanceof Fortress ||
      improvement instanceof Mine,
    clearedWithCity: (improvement) => improvement instanceof Irrigation,
    givenToTile: [
      [
        Irrigation,
        (city) =>
          game.rules
            .get(Available)
            .some((rule: Available): boolean =>
              rule.validate(city.tile(), Irrigation, city.player())
            ),
      ],
      // ...and it has a Road whatever its terrain.
      [Road],
    ],
    inTheWay: (unit, player) =>
      isInTheWay(unit, player, game.interactions, game.rules),
    // A captured city loses a citizen, unless it went over of its own accord. One with a single citizen keeps them if it
    //  has any culture, or is its captor's own again, and is destroyed if not.
    shrinksWhenCaptured: (city, captor, cause) => !isRevolt(cause),
    outlastsCapture: (city, captor) =>
      city.originalPlayer() === captor || hasCulture(city, game),
    // A Granary keeps half of what the city had to store.
    keptOnGrowth: (cityGrowth) => {
      const granary = activeBuildings(cityGrowth.city(), game).find(
        ({ entry }) => entry.growthStore !== undefined
      );

      return granary === undefined
        ? null
        : [
            Math.floor(
              (cityGrowth.cost().value() * granary.entry.growthStore!) / 100
            ),
            granary.source.constructor.name,
          ];
    },
    cannotGrow: (cityGrowth) => growthLimit(cityGrowth, game) !== null,
    // Longevity's second citizen, if there's room for one.
    growsAgain: (cityGrowth) =>
      activeBuildings(cityGrowth.city(), game).some(
        ({ entry }) => entry.growsByTwo
      ),
    UnitSupportFood,
    produce: produceWithSupport(UnitSupportProduction, game),
  });

  registerAvailableSpecialists(game.availableSpecialists);

  game.classes.register(CivilEngineer, Policeman);

  game.rules.register(
    ...cityBuildOnce(),
    ...cityPlunder({
      cityGrowthRegistry: game.cityGrowth,
      cityRegistry: game.cities,
      engine: game.engine,
      playerTreasuryRegistry: game.playerTreasuries,
    }),
    ...shared.buildingCancelled,
    ...shared.buildingComplete,
    ...shared.buildingHeld,
    ...shared.canBeWorked,
    ...shared.captured,
    ...cityCost(game),
    ...shared.created,
    ...shared.lost,
    ...shared.destroyed,
    new Destroyed(
      'civ3-city:city/destroyed/remove-trade-routes',
      new Effect((city: City): void =>
        removeTradeRoutes(city, game.tradeRoutes)
      )
    ),
    ...shared.foodExhausted,
    ...shared.foodStorage,
    ...shared.grow,
    ...cityGrowthCost(game.difficulty, game.clients),
    ...shared.renamed,
    ...shared.processYield,
    ...shared.shrink,
    ...citySpecialistAvailable(game),
    ...shared.tiles,
    ...shared.tileReassigned,
    ...shared.tileReleased,
    ...shared.tileWorked,
    ...cityYield(game),
    ...centreTile(game),
    ...shared.playerAction,
    ...shared.turnStart,
    ...shared.unitMoved,
    ...shared.unitUnsupported,
    ...tileImprovementBuilt(game.cities, game.rules, game.tileImprovements)
  );
};

register(defaultGame);

export default register;
