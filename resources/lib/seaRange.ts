import { Astronomy, Magnetism, Navigation } from '../../science/Advances';
import { Coast, Ocean, Sea } from '../../world/Terrains';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Tile from '@civ-clone/core-world/Tile';

/**
 * The groups of `ports` joined by water `player`'s trade can cross: the Coast always, the Sea with Astronomy, and the
 *  Ocean with Navigation or Magnetism. Nothing passes a tile that is `closed`, by an enemy's ship.
 */
export const seaRange = (
  ports: City[],
  player: Player,
  research: PlayerResearch,
  closed: Set<Tile> = new Set()
): City[][] => {
  const sea = research.completed(Astronomy),
    ocean = research.completed(Navigation) || research.completed(Magnetism),
    sails = (tile: Tile): boolean => {
      const terrain = tile.terrain();

      return (
        !closed.has(tile) &&
        (terrain instanceof Coast ||
          (sea && terrain instanceof Sea) ||
          (ocean && terrain instanceof Ocean))
      );
    },
    portAt = new Map<Tile, City[]>(),
    seen = new Set<Tile>(),
    groups: City[][] = [];

  ports.forEach((city: City): void =>
    city
      .tile()
      .getNeighbours()
      .filter(sails)
      .forEach((tile: Tile): void => {
        portAt.set(tile, [...(portAt.get(tile) ?? []), city]);
      })
  );

  portAt.forEach((_, start: Tile): void => {
    if (seen.has(start)) {
      return;
    }

    const group = new Set<City>(),
      queue = [start];

    seen.add(start);

    for (let tile = queue.pop(); tile !== undefined; tile = queue.pop()) {
      portAt.get(tile)?.forEach((city) => group.add(city));

      tile.getNeighbours().forEach((next: Tile): void => {
        if (!seen.has(next) && sails(next)) {
          seen.add(next);
          queue.push(next);
        }
      });
    }

    groups.push([...group]);
  });

  return groups;
};

export default seaRange;
