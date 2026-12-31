import City from '@civ-clone/core-city/City';
import { Gold } from '@civ-clone/library-city/Yields';
import RansackCity from '../barbarians/RansackCity';
import { Horseman } from '../unit/Units';
import barbarianPlayer from '../barbarians/lib/barbarianPlayer';
import { expect } from 'chai';
import { setUp } from './lib/game';
import worldOf from '../barbarians/lib/worldOf';

describe('barbarians at a city nobody defends', function (): void {
  this.timeout(20000);

  const raid = async (gold: number, shields: number, rolled: number = 0) => {
    const { game, player, at, addCity, roll } = await setUp(),
      city = addCity(player, 5, 5, 2),
      other = addCity(player, 12, 5, 2),
      barbarians = barbarianPlayer(game, worldOf(game)!),
      raider = new Horseman(null, barbarians, at(6, 5), game.rules),
      told: unknown[] = [],
      treasury = game.playerTreasuries.getByPlayerAndType(player, Gold),
      progress = game.cityBuilds.getByCity(city).progress();

    treasury.set(gold);
    progress.set(shields);
    game.engine.on('city:ransacked', (ransacked: City, by, lost) =>
      told.push([ransacked === city, by === barbarians, lost])
    );
    roll(rolled);

    const order = raider
      .actions(city.tile())
      .find((action) => action instanceof RansackCity);

    order?.perform();

    return {
      city,
      gold: treasury.value(),
      offered: order !== undefined,
      other,
      player,
      raider,
      shields: progress.value(),
      told,
    };
  };

  it('should make off with its share of the gold, and leave the city its player’s', async (): Promise<void> => {
    const { city, gold, offered, player, raider, shields, told } = await raid(
      100,
      7
    );

    expect(offered).to.equal(true);
    expect([gold, shields]).to.eql([60, 7]);
    expect(city.player() === player && !city.destroyed()).to.equal(true);
    expect(raider.destroyed()).to.equal(true);
    expect(told).to.eql([[true, true, { gold: 40, shields: 0 }]]);
  });

  it('should wreck what is being built instead, by chance or for want of gold', async (): Promise<void> => {
    for (const [held, rolled] of [
      [100, 0.9],
      [0, 0],
    ]) {
      const { gold, shields, told } = await raid(held, 7, rolled);

      expect([gold, shields]).to.eql([held, 0]);
      expect(told).to.eql([[true, true, { gold: 0, shields: 7 }]]);
    }
  });

  it('should take nothing from a city that has nothing', async (): Promise<void> => {
    const { city, gold, raider, told } = await raid(0, 0);

    expect(gold).to.equal(0);
    expect([city.destroyed(), raider.destroyed()]).to.eql([false, true]);
    expect(told).to.eql([[true, true, { gold: 0, shields: 0 }]]);
  });
});
