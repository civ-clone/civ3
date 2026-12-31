import {
  Battleship,
  Destroyer,
  MissileCruiser,
  NuclearSubmarine,
  Submarine,
  TacticalNuclear,
} from '../unit/Units';
import DetectsSubmerged from '@civ-clone/base-unit-trait-detects-submerged/DetectsSubmerged';
import Submerged from '@civ-clone/base-unit-trait-submerged/Submerged';
import Unit from '@civ-clone/core-unit/Unit';
import { bombardTargets } from '../bombard/lib/targets';
import { declareWar } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import { nuclearTargets } from '../bombard/lib/nuclear';
import { setUp } from './lib/game';
import { unitTable } from '../unit/unitTable';

describe('submarines', function (): void {
  this.timeout(20000);

  it('should be what the game hides, and be found by what it says finds them', async (): Promise<void> => {
    const { game, player, at } = await setUp(),
      having = (trait: unknown): string[] =>
        unitTable
          .map(({ unit }) => unit)
          .filter((Type) =>
            new Type(null, player, at(16, 5), game.rules).hasTrait(trait as any)
          )
          .map(({ name }) => name)
          .sort();

    expect(having(Submerged)).to.deep.equal(['NuclearSubmarine', 'Submarine']);
    expect(having(DetectsSubmerged)).to.deep.equal([
      'Destroyer',
      'MissileCruiser',
      'NuclearSubmarine',
      'Submarine',
    ]);
  });

  it('should be seen at sea only by whoever has one of those with it in sight', async (): Promise<void> => {
    const { game, player, enemy, at, addCity } = await setUp(),
      put = (Type: any, owner: any, x: number, y: number): Unit =>
        new Type(null, owner, at(x, y), game.rules, game.transports),
      submarine = put(NuclearSubmarine, enemy, 17, 5),
      missile = put(TacticalNuclear, enemy, 17, 5),
      seen = (): boolean[] =>
        [submarine, missile].map((unit) => isSeenBy(unit, player, game.rules));

    (submarine as NuclearSubmarine).stow(missile);

    const battleship = put(Battleship, player, 17, 6);

    expect(seen()).to.deep.equal([false, false]);

    // At war, its guns and a missile find nothing there, though they see the tile.
    declareWar(dependenciesOf(game), player, enemy);

    const silo = put(TacticalNuclear, player, 16, 6),
      aimedAt = (): number[] => [
        bombardTargets(battleship, game).length,
        nuclearTargets(silo, game).length,
      ];

    expect(aimedAt()).to.deep.equal([0, 0]);

    const destroyer = put(Destroyer, player, 16, 5);

    expect(seen()).to.deep.equal([true, true]);
    expect(aimedAt()).to.deep.equal([1, 1]);
    destroyer.destroy();
    expect(seen()).to.deep.equal([false, false]);

    // Two tiles off, for the ship that sees as far.
    const sights = [Destroyer, MissileCruiser].map((Type) => {
      const ship = put(Type, player, 17, 7),
        [saw] = seen();

      ship.destroy();

      return saw;
    });

    expect(sights).to.deep.equal([false, true]);

    // In port it's there for anybody to see.
    const port = put(Submarine, enemy, 13, 12);

    expect(isSeenBy(port, player, game.rules)).to.equal(false);
    addCity(enemy, 13, 12);
    expect(isSeenBy(port, player, game.rules)).to.equal(true);
  });
});
