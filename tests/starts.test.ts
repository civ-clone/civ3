import {
  Carthaginian,
  French,
  German,
  Greek,
  Mongol,
} from '../civilization/Civilizations';
import { Grassland, Sea } from '../world/Terrains';
import Civilization from '@civ-clone/core-civilization/Civilization';
import PickStartTile from '@civ-clone/core-world-generator/Rules/PickStartTile';
import Player from '@civ-clone/core-player/Player';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
import civ1Distance from '../world/lib/civ1Distance';
import { civilizationEntry } from '../civilization/civilizationTable';
import { expect } from 'chai';
import { worldSizeOf } from '../world/lib/worldSize';
import { pickSite } from '../world/Rules/Player/pick-start-tile';
import { setUp } from './lib/game';

describe('where a civilization starts', function (): void {
  this.timeout(20000);

  const isCoastal = (tile: Tile): boolean =>
      tile.getNeighbours().some((neighbour) => neighbour.isWater()),
    /** Where each of `civilizations` is put, in turn, with every chance falling at `chance`. */
    starts = async (
      chance: number,
      civilizations: (typeof Civilization)[],
      terrain?: (x: number, y: number) => typeof Terrain
    ): Promise<Tile[]> => {
      const { game, at, roll } = await setUp(terrain),
        world = at(0, 0).map() as World,
        used: Tile[] = [];

      roll(chance);

      civilizations.forEach((CivilizationType) => {
        const player = new Player(game.rules);

        player.setCivilization(new CivilizationType());
        used.push(
          game.rules.process(PickStartTile, world, player, [...used])[0]
        );
      });

      return used;
    };

  it('should be by the sea for one good at sailing, and anywhere for another', async (): Promise<void> => {
    expect(civilizationEntry(Carthaginian)!.traits).to.include('seafaring');
    expect(civilizationEntry(Mongol)!.traits).not.to.include('seafaring');

    const chances = [0, 0.2, 0.4, 0.6, 0.8, 0.99],
      all = async (of: typeof Civilization): Promise<boolean[]> => {
        const coastal = [];

        for (const chance of chances) {
          coastal.push(isCoastal((await starts(chance, [of]))[0]));
        }

        return coastal;
      };

    expect(await all(Carthaginian)).to.deep.equal(chances.map(() => true));
    expect(await all(Mongol)).to.include(false);
  });

  it('should not take a pond for the sea', async (): Promise<void> => {
    const terrain = (x: number, y: number): typeof Terrain =>
      x >= 14 || (x === 5 && y === 9) ? Sea : Grassland;

    for (const chance of [0, 0.25, 0.5, 0.75, 0.99]) {
      const [start] = await starts(chance, [Carthaginian], terrain);

      expect([0, 13]).to.include(start.x());
    }
  });

  it('should keep its distance rather than be by the sea', async (): Promise<void> => {
    const [first, second, third] = await starts(0, [
        Carthaginian,
        Carthaginian,
        Carthaginian,
      ]),
      { startDistance } = worldSizeOf(first.map() as World);

    expect(isCoastal(first)).to.equal(true);
    [
      [first, second],
      [first, third],
      [second, third],
    ]
      .filter((pair) => pair.every(isCoastal))
      .forEach(([one, other]) =>
        expect(civ1Distance(one, other)).to.be.at.least(startDistance)
      );
  });

  it('should be by the sea still where nobody can be as far apart as they should', async (): Promise<void> => {
    const { game, at } = await setUp(),
      world = at(0, 0).map() as World,
      // As far as can be from somebody inland, by the sea or a tile or two from it.
      chosen = (bySea: boolean): boolean[] =>
        [0, 0.2, 0.4, 0.6, 0.8, 0.99].map((chance) =>
          isCoastal(
            pickSite({
              width: world.width(),
              height: world.height(),
              landMasses: world.landMasses(),
              away: [at(3, 10)],
              distance: 100,
              bySea,
              goodyHutRegistry: game.goodyHuts,
              terrainFeatureRegistry: game.terrainFeatures,
              randomNumberGenerator: () => chance,
              ruleRegistry: game.rules,
            })!
          )
        );

    expect(chosen(false)).to.include(false);
    expect(chosen(true)).not.to.include(false);
  });

  it('should be nearer to one of its own culture than to another', async (): Promise<void> => {
    expect(civilizationEntry(German)!.cultureGroup).to.equal(
      civilizationEntry(French)!.cultureGroup
    );
    expect(civilizationEntry(Mongol)!.cultureGroup).not.to.equal(
      civilizationEntry(French)!.cultureGroup
    );

    let near = 0,
      far = 0;

    for (const chance of [0, 0.3, 0.6, 0.9]) {
      const [french, german] = await starts(chance, [French, German]),
        [other, mongol] = await starts(chance, [French, Mongol]);

      expect(german).not.to.equal(french);
      near += civ1Distance(french, german);
      far += civ1Distance(other, mongol);
    }

    expect(near).to.be.below(far);
  });
});
