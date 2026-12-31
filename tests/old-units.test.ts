import { Barracks, Temple } from '../city-improvement/CityImprovements';
import { BronzeWorking, Feudalism, IronWorking } from '../science/Advances';
import { Settlers, Spearman, Warrior } from '../unit/Units';
import Stranded, { STRANDED_FOR } from '../computer-player/Strategies/Stranded';
import { Setting, setUp } from './lib/game';
import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import BuildPriority from '@civ-clone/core-city-build/Rules/BuildPriority';
import City from '@civ-clone/core-city/City';
import { Client } from '@civ-clone/core-client/Client';
import Colony from '../colonies/Colony';
import { Iron } from '../world/TerrainFeatures';
import Stowed from '@civ-clone/base-unit-action-embark/Busy/Stowed';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';
import { goldOf } from '@civ-clone/base-unit-action-upgrade/lib/gold';

describe('computer players’ old units', function (): void {
  this.timeout(20000);

  describe('left where they are', (): void => {
    const waiting = async () => {
      const setting = await setUp(),
        { game, player } = setting,
        strategy = new Stranded(game);

      return {
        ...setting,
        strategy,
        // The start of a turn of the player's, that many turns on.
        turns: (count: number): void => {
          for (let i = 0; i < count; i++) {
            const action = new BeforeTurn(player, player);

            if (strategy.handles(action)) {
              strategy.attempt(action);
            }

            game.turn.increment();
          }
        },
      };
    };

    it('should be given up on, where they are Settlers with nowhere to go', async (): Promise<void> => {
      const { game, player, at, turns } = await waiting(),
        stuck = new Settlers(null, player, at(5, 5), game.rules),
        moving = new Settlers(null, player, at(8, 5), game.rules),
        aboard = new Settlers(null, player, at(5, 5), game.rules);

      aboard.setBusy(new Stowed(game.rules));
      turns(STRANDED_FOR);
      expect(stuck.destroyed()).to.equal(false);
      moving.setTile(at(9, 5));
      turns(1);
      expect([stuck, moving, aboard].map((unit) => unit.destroyed())).to.eql([
        true,
        false,
        false,
      ]);
      turns(STRANDED_FOR);
      expect(moving.destroyed()).to.equal(true);
      expect(aboard.destroyed()).to.equal(false);
    });

    it('should leave a person’s to them', async (): Promise<void> => {
      const { game, player, at, turns } = await waiting(),
        stuck = new Settlers(null, player, at(5, 5), game.rules);

      game.clients.register(new Client(player));
      turns(STRANDED_FOR + 2);
      expect(stuck.destroyed()).to.equal(false);
    });

    it('should go only while they cost something, guard nothing and have been replaced', async (): Promise<void> => {
      const { game, player, at, addCity, turns } = await waiting(),
        city = addCity(player, 5, 5),
        research = game.playerResearch.getByPlayer(player),
        old = (x: number, y: number): Unit =>
          new Warrior(null, player, at(x, y), game.rules),
        guard = old(8, 8),
        home = old(5, 5),
        out = [old(9, 3), old(9, 4)],
        gone = (): boolean[] =>
          [guard, home, ...out].map((unit) => unit.destroyed());

      game.tileImprovements.register(new Colony(at(8, 8), player, game.rules));
      expect(city.player()).to.equal(player);
      // Four are kept for nothing.
      research.addAdvance(IronWorking);
      turns(STRANDED_FOR + 2);
      expect(gone()).to.eql([false, false, false, false]);

      const spearman = new Spearman(null, player, at(9, 5), game.rules);

      // One fewer is enough.
      turns(1);
      expect(gone()).to.eql([false, false, true, false]);
      Array.from(
        { length: 40 },
        (): Unit => new Spearman(null, player, at(5, 5), game.rules)
      );
      turns(STRANDED_FOR);
      expect(gone()).to.eql([false, false, true, true]);
      expect(spearman.destroyed()).to.equal(false);
      research.addAdvance(Feudalism);
      turns(STRANDED_FOR + 1);
      expect(spearman.destroyed()).to.equal(true);
      expect(gone()).to.eql([false, false, true, true]);
    });
  });

  describe('in a city', (): void => {
    const garrison = async (): Promise<
      Setting & { city: City; gold: any; wants: (item?: unknown) => number }
    > => {
      const setting = await setUp(),
        { game, player, at, addCity } = setting,
        city = addCity(player, 5, 5);

      game.terrainFeatures.register(new Iron(at(5, 5).terrain()));
      [BronzeWorking, IronWorking, Feudalism].forEach((advance) =>
        game.playerResearch.getByPlayer(player).addAdvance(advance)
      );
      new Spearman(null, player, at(5, 5), game.rules);

      return {
        ...setting,
        city,
        gold: goldOf(game.playerTreasuries, player)!,
        wants: (item: unknown = Barracks): number =>
          game.rules
            .get(BuildPriority)
            .filter((rule) => rule.id().includes('barracks-to-rearm'))
            .filter((rule) =>
              rule.validate(
                game.cityBuilds.getByCity(city),
                item as any,
                city.yields()
              )
            )
            .reduce(
              (total, rule) =>
                total +
                rule.process(
                  game.cityBuilds.getByCity(city),
                  item as any,
                  city.yields()
                ),
              0
            ),
      };
    };

    it('should have a computer player with gold to spare build Barracks to re-arm them', async (): Promise<void> => {
      const { game, player, at, city, gold, wants } = await garrison();

      gold.set(0);
      expect(wants()).to.equal(0);
      gold.set(1000);
      expect(wants()).to.equal(2);
      expect(wants(Temple)).to.equal(0);
      // As many as they can pay for, and no more than so much.
      Array.from(
        { length: 5 },
        () => new Spearman(null, player, at(5, 5), game.rules)
      );
      expect(wants()).to.equal(6);
      gold.set(90);
      expect(wants()).to.equal(2);
      gold.set(1000);
      game.cityImprovements.register(new Barracks(city, game.rules));
      expect(wants()).to.equal(0);
    });

    it('should leave a person’s city alone', async (): Promise<void> => {
      const { game, player, gold, wants } = await garrison();

      gold.set(1000);
      game.clients.register(new Client(player));
      expect(wants()).to.equal(0);
    });
  });
});
