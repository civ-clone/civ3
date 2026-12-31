import { Artillery, Bomber, Warrior } from '../unit/Units';
import { afterTurn, levelOf, percentFrom } from '../war-weariness/lib/points';
import { Client } from '@civ-clone/core-client/Client';
import { Mine } from '../world/TileImprovements';
import Bombard from '../bombard/Bombard';
import Unit from '@civ-clone/core-unit/Unit';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { setUp } from './lib/game';
import { warWeariness } from '../war-weariness/WarWeariness';

class Person extends Client {}

const fire = (unit: Unit, x: number, y: number, at: any): void =>
  unit.action(
    unit.actions(at(x, y)).find((action) => action instanceof Bombard) as any
  );

describe('war weariness', (): void => {
  it('should be felt from 31 points, and more at 61, 91 and 121', (): void => {
    expect([-5, 0, 30, 31, 60, 61, 90, 91, 120, 121].map(levelOf)).to.eql([
      0, 0, 0, 1, 1, 2, 2, 3, 3, 4,
    ]);
    expect(percentFrom(40, 'low')).to.equal(25);
    expect(percentFrom(70, 'low')).to.equal(50);
    expect(percentFrom(40, 'high')).to.equal(50);
    expect(percentFrom(200, 'none')).to.equal(0);
    expect(percentFrom(-1, 'none')).to.equal(-25);
  });

  it('should wear off in peace: 121 points are below 31 on the 19th turn, and gone on the 43rd', (): void => {
    const turns = [121];

    while (turns[turns.length - 1] > 0) {
      turns.push(afterTurn(turns[turns.length - 1], true, true));
    }

    expect(turns.slice(1, 4)).to.eql([113, 106, 99]);
    expect(turns.findIndex((points) => points < 31)).to.equal(19);
    expect(turns.length - 1).to.equal(43);
  });

  it('should not wear off below what is felt while the war goes on', (): void => {
    expect(afterTurn(40, true, false)).to.equal(39);
    expect(afterTurn(40, false, false)).to.equal(40);
    expect(afterTurn(30, true, false)).to.equal(30);
    expect(afterTurn(-30, true, true)).to.equal(-28);
    expect(afterTurn(-1, true, true)).to.equal(0);
  });

  it('should count a bombardment once, however many shots hit and whoever stands there', async function (): Promise<void> {
    this.timeout(20000);

    const { game, player, enemy, at, addCity, roll } = await setUp(),
      points = (): number =>
        game.extension(warWeariness).between(enemy, player).points();

    game.clients.register(new Person(enemy));
    addCity(player, 3, 5);
    addCity(enemy, 12, 12);
    drawBorders(game);
    roll(0);

    const hurt = new Warrior(null, enemy, at(12, 10), game.rules),
      gun = new Artillery(null, player, at(12, 9), game.rules);

    const before = points();

    fire(gun, 12, 10, at);
    expect(hurt.hitPoints()[0]).to.equal(1);
    expect(points() - before).to.equal(1);

    new Mine(at(13, 12), game.rules);
    // One of the attacker's own is on the tile too.
    new Warrior(null, player, at(13, 12), game.rules);

    const then = points(),
      plane = new Bomber(null, player, at(3, 5), game.rules);

    plane.setTile(at(12, 9));
    fire(plane, 13, 12, at);
    expect(
      game.tileImprovements
        .getByTile(at(13, 12))
        .some((improvement) => improvement instanceof Mine)
    ).to.equal(false);
    expect(points() - then).to.equal(1);
  });
});
