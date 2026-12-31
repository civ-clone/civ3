import { activeBuildings } from '../../city-improvement/lib/buildings';
import { buildingTable } from '../../city-improvement/buildingTable';
import { facesOf, luxuriesOf } from '../../city-happiness/lib/luxuries';
import Game from '@civ-clone/core-game/Game';
import { Lendable } from '@civ-clone/base-deal-term-resource/ResourceTerm';
import Player from '@civ-clone/core-player/Player';
import networkOf from './network';
import { resourceTable } from '../resourceTable';
import { smallWonderTable } from '../../wonder/smallWonderTable';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import { unitTable } from '../../unit/unitTable';
import { wonderTable } from '../../wonder/wonderTable';

const needing = [
  ...unitTable,
  ...buildingTable,
  ...wonderTable,
  ...smallWonderTable,
];

/**
 * What a source of `resource` would do for `player`, who has none: for a luxury, a point for each citizen it would make
 *  happy; for a strategic resource, one for each city that could build with it, if they know how to build anything that
 *  needs it. Nothing where they have it already. The cities are those joined to the capital, as any it was lent would be.
 */
export const worthOf = (
  game: Game,
  player: Player,
  resource: Lendable
): number => {
  const network = networkOf(game),
    capital = network.capitalOf(player),
    Resource = resource as typeof TerrainFeature;

  if (capital === null || network.sources(capital, Resource) > 0) {
    return 0;
  }

  const cities = [...network.groupOf(capital).cities],
    research = game.playerResearch.getByPlayer(player);

  if (
    resourceTable.find((entry) => entry.resource === resource)?.kind ===
    'luxury'
  ) {
    return cities.reduce(
      (faces, city) =>
        faces +
        facesOf(
          luxuriesOf(city, game).length + 1,
          activeBuildings(city, game).some(({ entry }) => entry.luxuryTrade)
        ),
      0
    );
  }

  return needing.some(
    ({ advance, resources }) =>
      resources?.includes(Resource) &&
      (advance === undefined || research.completed(advance))
  )
    ? cities.length
    : 0;
};

export default worthOf;
