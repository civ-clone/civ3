import { Artillery, Catapult, Spearman, Workers } from '../unit/Units';
import { Crater, Pollution, Road } from '../world/TileImprovements';
import { CleanPollution } from '../unit/Actions';
import Bombard from '../bombard/Bombard';
import { CRATER_CHANCE } from '../bombard/lib/craters';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import WarmingPollution from '@civ-clone/base-global-warming/Rules/WarmingPollution';
import { expect } from 'chai';
import { setUp } from './lib/game';

const fire = (unit: Unit, to: Tile): void =>
  unit.action(unit.actions(to).find((action) => action instanceof Bombard)!);

describe('craters', function (): void {
  this.timeout(20000);

  const start = async (Gun: typeof Unit = Artillery, chance: number = 0) => {
    const setting = await setUp(),
      { at, game, player } = setting,
      gun = new Gun(null, player, at(5, 5), game.rules),
      target = at(6, 5);

    // On the enemy's land.
    setting.addCity(setting.enemy, 7, 5, 3);

    return {
      ...setting,
      gun,
      target,
      // Aimed at the first thing there, and hitting it, and then whether a crater is left.
      aim: () => setting.rollEach(0, 0, 0, chance),
      craters: () =>
        game.tileImprovements
          .getByTile(target)
          .filter((improvement) => improvement instanceof Crater).length,
    };
  };

  it('should be left where the last improvement goes, and spoil the tile until it is cleared', async (): Promise<void> => {
    const { aim, craters, game, gun, player, target } = await start(),
      total = () =>
        target.yields(player).reduce((sum, made) => sum + made.value(), 0),
      whole = total();

    new Road(target, game.rules);
    aim();
    fire(gun, target);
    expect(craters()).to.equal(1);
    expect(total()).to.be.lessThan(whole);

    const workers = new Workers(null, player, target, game.rules);

    expect(
      workers.actions(target).some((action) => action instanceof CleanPollution)
    ).to.equal(true);
    expect(game.rules.process(WarmingPollution, [target])).to.eql([0]);
    new Pollution(target, game.rules);
    expect(game.rules.process(WarmingPollution, [target])).to.eql([1]);
  });

  it('should not be left every time, nor by a Catapult, nor while anything is still there', async (): Promise<void> => {
    const unlucky = await start(Artillery, CRATER_CHANCE),
      catapult = await start(Catapult),
      held = await start();

    [unlucky, catapult, held].forEach(({ aim, game, gun, target }) => {
      new Road(target, game.rules);

      if (target === held.target) {
        new Spearman(null, held.enemy, target, game.rules);
      }

      aim();
      fire(gun, target);
    });

    expect([unlucky, catapult, held].map(({ craters }) => craters())).to.eql([
      0, 0, 0,
    ]);
  });
});
