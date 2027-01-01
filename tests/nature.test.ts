import { FloodPlain, Grassland, Hills, Sea, Volcano } from '../world/Terrains';
import { Pollution, Road } from '../world/TileImprovements';
import { Settlers, Spearman } from '../unit/Units';
import { diseaseChance, infect } from '../nature/lib/disease';
import { eruptionChance, stirVolcanoes } from '../nature/lib/eruption';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Iron } from '../world/TerrainFeatures';
import { IronWorking, Sanitation } from '../science/Advances';
import { drawBorders } from '../culture/lib/borders';
import { ranOutOf } from '../resources/lib/ranOut';
import SmokingVolcano, { smokingVolcanoes } from '../nature/SmokingVolcano';
import currentWorld from '../world/lib/currentWorld';
import depleteDeposits from '../nature/lib/deposits';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('what the world does of itself', function (): void {
  this.timeout(20000);

  it('should have a deposit in use run out, and turn up where it could lie', async (): Promise<void> => {
    const { game, player, at, addCity, roll } = await setUp((x, y) =>
        x >= 14
          ? Sea
          : (x === 5 && y === 5) || (x === 9 && y === 9)
          ? Hills
          : Grassland
      ),
      world = currentWorld(game.landMasses)!,
      irons = (): boolean[] =>
        [at(5, 5), at(9, 9)].map(
          (tile) =>
            game.terrainFeatures
              .getByTerrain(tile.terrain())
              .filter((feature) => feature instanceof Iron).length > 0
        );

    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    game.terrainFeatures.register(new Iron(at(5, 5).terrain()));
    roll(0);

    // Nobody uses it.
    expect(depleteDeposits(world, game).length).to.equal(0);

    addCity(player, 5, 5);
    roll(0.9);
    expect(depleteDeposits(world, game).length).to.equal(0);

    roll(0);
    expect(
      depleteDeposits(world, game).map(
        ([{ resource }, from, to]) =>
          (resource as unknown) === Iron && from === at(5, 5) && to === at(9, 9)
      )
    ).to.deep.equal([true]);
    expect(irons()).to.deep.equal([false, true]);
  });

  it('should bring disease to those who work a Flood Plain, until Sanitation', async (): Promise<void> => {
    const { game, player, addCity } = await setUp((x) =>
        x >= 14 ? Sea : FloodPlain
      ),
      city = addCity(player, 5, 5, 4);

    const worked = game.workedTiles.getTilesByCity(city).length;

    expect(worked).to.be.greaterThan(1);

    expect(diseaseChance(city, game)).to.be.closeTo(0.005 * worked, 1e-9);

    game.playerResearch.getByPlayer(player).addAdvance(Sanitation);
    expect(diseaseChance(city, game)).to.equal(0);
  });

  it('should take two people, and never the last', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      size = (city: any): number => game.cityGrowth.getByCity(city).size(),
      large = addCity(player, 5, 5, 4),
      small = addCity(player, 9, 9, 2);

    expect([infect(large, game), infect(small, game)]).to.deep.equal([2, 1]);
    expect([size(large), size(small)]).to.deep.equal([2, 1]);
    expect(infect(small, game)).to.equal(0);
  });

  it('should have a volcano smoke for two turns and then lay waste to the land about it', async (): Promise<void> => {
    const { game, player, at, addCity, roll } = await setUp((x, y) =>
        x >= 14 ? Sea : x === 5 && y === 5 ? Volcano : Grassland
      ),
      world = currentWorld(game.landMasses)!,
      city = addCity(player, 4, 4, 3),
      buried = new Spearman(null, player, at(6, 5), game.rules),
      safe = new Spearman(null, player, at(4, 4), game.rules),
      stir = (): number[] => {
        const { smoking, erupted } = stirVolcanoes(world, 1, game);

        return [smoking.length, erupted.length];
      };

    new Settlers(null, player, at(12, 12), game.rules);
    game.tileImprovements.register(new Road(at(6, 5), game.rules));
    expect(eruptionChance(1)).to.be.greaterThan(0);

    roll(0.99);
    expect(stir()).to.deep.equal([0, 0]);
    roll(0);
    expect(stir()).to.deep.equal([1, 0]);
    expect(game.extension(smokingVolcanoes).length).to.equal(1);
    expect(stir()).to.deep.equal([0, 0]);
    expect(stir()).to.deep.equal([0, 1]);
    expect(game.extension(smokingVolcanoes).length).to.equal(0);

    expect([buried.destroyed(), safe.destroyed()]).to.deep.equal([true, false]);
    expect(game.cityGrowth.getByCity(city).size()).to.equal(3);
    expect(
      game.tileImprovements
        .getByTile(at(6, 5))
        .map((improvement) => improvement.constructor === Pollution)
    ).to.deep.equal([true]);
    expect(
      game.tileImprovements
        .getByTile(at(4, 4))
        .some((improvement) => improvement instanceof Pollution)
    ).to.equal(false);
    expect(new SmokingVolcano(at(5, 5)).turnsLeft()).to.equal(2);
  });

  it('should do all of it as a turn ends, and tell of it', async (): Promise<void> => {
    const { game, player, addCity, roll } = await setUp((x, y) =>
        x >= 14 ? Sea : x === 9 && y === 9 ? Volcano : FloodPlain
      ),
      told: string[] = [];

    addCity(player, 5, 5, 3);
    ['city:disease', 'volcano:smoking'].forEach((event) =>
      game.engine.on(event, () => told.push(event))
    );
    roll(0);
    game.turn.increment();
    game.rules.process(End, game.turn);

    expect(told).to.include.members(['city:disease', 'volcano:smoking']);
  });

  it('should keep in mind, as a turn ends, whose deposit ran out', async (): Promise<void> => {
    const { game, player, at, addCity, roll } = await setUp((x, y) =>
      x >= 14 ? Sea : x === 5 && y === 5 ? Hills : Grassland
    );

    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    game.terrainFeatures.register(new Iron(at(5, 5).terrain()));
    addCity(player, 5, 5);
    drawBorders(game);
    game.playerResearch.getByPlayer(player).addAdvance(IronWorking);
    roll(0);
    game.turn.increment();
    game.rules.process(End, game.turn);

    expect(ranOutOf(player, game)).to.deep.equal([
      { resource: 'Iron', turn: game.turn.value() },
    ]);
  });
});
