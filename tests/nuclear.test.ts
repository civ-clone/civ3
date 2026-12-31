import { Aluminium, Uranium } from '../world/TerrainFeatures';
import { Nuclear, Settlers, TacticalNuclear, Warrior } from '../unit/Units';
import { Setting, setUp } from './lib/game';
import City from '@civ-clone/core-city/City';
import { ManhattanProject } from '../wonder/Wonders';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import NuclearWeapons from '../computer-player/Strategies/NuclearWeapons';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import { Pollution } from '../world/TileImprovements';
import { Fission, Rocketry, Satellites } from '../science/Advances';
import { StrategicMissileDefence } from '../wonder/SmallWonders';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { Contact } from '../diplomacy/Interactions';
import { atPeace } from '../diplomacy/lib/standing';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';
import { nuclearTargets, nuclearWeaponsAllowed } from '../bombard/lib/nuclear';

describe('nuclear weapons', function (): void {
  this.timeout(20000);

  const strikeAt = (unit: Unit, to: Tile): any =>
      unit.actions(to).find((action) => action instanceof NuclearAttack),
    /** An enemy city of eight at 10, 5, and one of the player's at 2, 5. */
    cold = async (): Promise<Setting & { home: City; target: City }> => {
      const setting = await setUp(),
        { player, enemy, at, addCity, game } = setting,
        home = addCity(player, 2, 5),
        target = addCity(enemy, 10, 5, 8);

      new Settlers(null, enemy, at(1, 15), game.rules);
      game.playerWorlds.getByPlayer(player).register(at(10, 5));

      return { ...setting, home, target };
    };

  it('should be made by nobody before the Manhattan Project, and then by all', async (): Promise<void> => {
    const { game, player, home, target } = await cold(),
      offered = (): boolean =>
        game.cityBuilds
          .getByCity(home)
          .available()
          .some((item) => (item.item() as unknown) === Nuclear);

    // The last two show where the resources are.
    [Satellites, Fission, Rocketry].forEach((advance) =>
      game.playerResearch.getByPlayer(player).addAdvance(advance)
    );
    [Aluminium, Uranium].forEach((Resource) =>
      game.terrainFeatures.register(new Resource(home.tile().terrain()))
    );

    expect(offered()).to.equal(false);

    // The enemy's.
    game.cityImprovements.register(
      new ManhattanProject(target, game.rules) as any
    );

    expect(offered()).to.equal(true);
  });

  it('should kill what is there, foul the land and be used up', async (): Promise<void> => {
    const { game, player, enemy, at, home, target, roll } = await cold(),
      missile = new Nuclear(home, player, at(2, 5), game.rules),
      there = [at(10, 5), at(11, 6)].map(
        (tile) => new Warrior(null, enemy, tile, game.rules)
      ),
      beyond = new Warrior(null, enemy, at(12, 5), game.rules);

    roll(0);
    missile.action(strikeAt(missile, at(10, 5)));

    expect(missile.destroyed()).to.equal(true);
    expect([...there, beyond].map((unit) => unit.destroyed())).to.deep.equal([
      true,
      true,
      false,
    ]);
    expect(game.cityGrowth.getByCity(target).size()).to.equal(4);
    expect(
      at(10, 5)
        .getNeighbours()
        .filter((tile) =>
          game.tileImprovements
            .getByTile(tile)
            .some((improvement) => improvement instanceof Pollution)
        ).length
    ).to.equal(8);
  });

  it('should leave each unit there an even chance, and none to the weapon', async (): Promise<void> => {
    const { game, player, enemy, at, home, target, rollEach } = await cold(),
      missile = new Nuclear(home, player, at(2, 5), game.rules),
      lucky = new Warrior(null, enemy, at(10, 5), game.rules),
      unlucky = new Warrior(null, enemy, at(10, 5), game.rules),
      own = new Warrior(null, player, at(11, 6), game.rules);

    rollEach(0.5, 0.49, 0.5);
    missile.action(strikeAt(missile, at(10, 5)));

    expect(
      [lucky, unlucky, own, missile].map((unit) => unit.destroyed())
    ).to.deep.equal([false, true, false, true]);
    expect(game.cityGrowth.getByCity(target).size()).to.equal(4);
  });

  it('should be stopped three times in four by a missile defence', async (): Promise<void> => {
    const { game, player, at, home, target, roll } = await cold(),
      strike = (): void => {
        const missile = new Nuclear(home, player, at(2, 5), game.rules);

        missile.action(strikeAt(missile, at(10, 5)));
        expect(missile.destroyed()).to.equal(true);
      },
      size = (): number => game.cityGrowth.getByCity(target).size();

    let stopped = 0;

    game.engine.on('unit:nuclear-stopped', () => stopped++);
    game.cityImprovements.register(
      new StrategicMissileDefence(target, game.rules) as any
    );

    roll(0.74);
    strike();
    expect(size()).to.equal(8);

    roll(0.76);
    strike();
    expect(size()).to.equal(4);
    expect(stopped).to.equal(1);
  });

  it('should reach the whole world, or six tiles', async (): Promise<void> => {
    const { game, player, at, home, target } = await cold(),
      far = new TacticalNuclear(home, player, at(3, 5), game.rules),
      near = new TacticalNuclear(home, player, at(4, 5), game.rules),
      missile = new Nuclear(home, player, at(2, 5), game.rules),
      reaches = (unit: Unit): boolean =>
        nuclearTargets(unit, game).includes(target.tile());

    expect([far, near, missile].map(reaches)).to.deep.equal([
      false,
      true,
      true,
    ]);
    expect(strikeAt(far, target.tile()) === undefined).to.equal(true);
  });

  it('should be sent by a computer player only at one who could answer', async (): Promise<void> => {
    const { game, player, enemy, at, home, target } = await cold(),
      strategy = new NuclearWeapons(game),
      missile = new Nuclear(home, player, at(2, 5), game.rules),
      attempt = (): boolean =>
        strategy.attempt(new ActiveUnit(player, missile) as any);

    // It is dealt with, by staying where it is: anything else that moved it would send it at the first enemy beside it.
    new Warrior(null, enemy, at(3, 6), game.rules);
    expect(attempt()).to.equal(true);
    expect(missile.destroyed()).to.equal(false);
    expect(missile.moves().value()).to.equal(0);
    expect(missile.tile() === at(2, 5)).to.equal(true);
    missile.moves().set(1);

    new Nuclear(target, enemy, at(10, 5), game.rules);

    expect(attempt()).to.equal(true);
    expect(missile.destroyed()).to.equal(true);
  });

  it('should be allowed for good, though the Manhattan Project is lost', async (): Promise<void> => {
    const { game, target } = await cold();

    game.cityImprovements.register(
      new ManhattanProject(target, game.rules) as any
    );
    target.destroy();

    expect(nuclearWeaponsAllowed(game)).to.equal(true);
  });

  it('should wrong nobody but whom it was sent at when it is stopped', async (): Promise<void> => {
    const { game, player, enemy, at, home, target, addCity, addPlayer, roll } =
        await cold(),
      third = addPlayer(),
      missile = new Nuclear(home, player, at(2, 5), game.rules);

    addCity(third, 11, 6, 8);
    game.cityImprovements.register(
      new StrategicMissileDefence(target, game.rules) as any
    );
    // In peace.
    game.interactions.register(new Contact(player, third, game.rules));
    roll(0);
    missile.action(strikeAt(missile, at(10, 5)));

    expect(missile.destroyed()).to.equal(true);
    expect(game.cityGrowth.getByCity(target).size()).to.equal(8);
    expect(
      atPeace({ interactionRegistry: game.interactions } as any, player, third)
    ).to.equal(true);
    expect(hasVendetta(third, player, game.interactions)).to.equal(false);
    expect(hasVendetta(enemy, player, game.interactions)).to.equal(true);
  });

  it('should bring war with everybody it hits, whom a computer player spares', async (): Promise<void> => {
    const { game, player, enemy, at, home, target, addCity, addPlayer } =
        await cold(),
      third = addPlayer(),
      missile = new Nuclear(home, player, at(2, 5), game.rules),
      peaceful = (): boolean =>
        atPeace(
          { interactionRegistry: game.interactions } as any,
          player,
          third
        );

    addCity(third, 11, 6, 8);
    new Nuclear(target, enemy, at(10, 5), game.rules);
    // In peace.
    game.interactions.register(new Contact(player, third, game.rules));

    new NuclearWeapons(game).attempt(new ActiveUnit(player, missile) as any);
    expect(missile.destroyed()).to.equal(false);
    expect(peaceful()).to.equal(true);

    missile.moves().set(1);
    missile.action(strikeAt(missile, at(10, 5)));
    expect(peaceful()).to.equal(false);
    expect(hasVendetta(third, player, game.interactions)).to.equal(true);
  });
});
