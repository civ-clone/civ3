import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import {
  Airport,
  Harbour,
  Marketplace,
  Palace,
} from '../city-improvement/CityImprovements';
import { Astronomy, BronzeWorking, IronWorking } from '../science/Advances';
import { Contact } from '../diplomacy/Interactions';
import { Coast, Grassland, Sea } from '../world/Terrains';
import { Coal, Dyes, Furs, Iron, Oil, Wine } from '../world/TerrainFeatures';
import { choicesOf } from '@civ-clone/core-deal/terms';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import City from '@civ-clone/core-city/City';
import Deal from '@civ-clone/core-deal/Deal';
import { Galley } from '../unit/Units';
import EmbargoTerm from '@civ-clone/base-deal-term-embargo/EmbargoTerm';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { register as registerEmbargo } from '@civ-clone/base-deal-term-embargo/registerRules';
import Player from '@civ-clone/core-player/Player';
import ResourceTerm from '@civ-clone/base-deal-term-resource/ResourceTerm';
import { Road } from '../world/TileImprovements';
import TerrainFeature from '@civ-clone/core-terrain-feature/TerrainFeature';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { checkDeal } from '@civ-clone/core-deal/settle';
import { dependenciesOf } from '../diplomacy/registerRules';
import { drawBorders } from '../culture/lib/borders';
import { expect } from 'chai';
import { luxuriesOf } from '../city-happiness/lib/luxuries';
import { cityHas } from '../city/lib/deriveBuildRules';
import { holdingsOf } from '../resources/lib/holdings';
import { noteRanOut, ranOutOf } from '../resources/lib/ranOut';
import { networkOf } from '../resources/lib/network';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';
import { valueTo, worthOf } from '../resources/lib/worth';
import { setUp } from './lib/game';

describe('resources lent between civilizations', function (): void {
  this.timeout(20000);

  // `player` has a capital at 3, 5 with Wine twice and Iron once by it, and `enemy`, at peace with them, one at 10, 5, with a
  //  city each side of it. A road runs between the capitals.
  const start = async ({
    road = true,
    terrain,
  }: {
    road?: boolean;
    terrain?: Parameters<typeof setUp>[0];
  } = {}) => {
    const setting = await setUp(terrain),
      { game, player, enemy, at, addCity } = setting,
      [home, theirs] = [addCity(player, 3, 5), addCity(enemy, 10, 5)],
      far = addCity(enemy, 10, 12),
      dependencies = dependenciesOf(game);

    makePeace(dependencies, player, enemy);
    registerAgreements(game);
    game.cityImprovements.unregister(
      ...game.cityImprovements
        .entries()
        .filter((improvement) => improvement instanceof Palace)
    );
    [home, theirs].forEach((city) => new Palace(city, game.rules));
    drawBorders(game);
    game.terrainFeatures.unregister(...game.terrainFeatures.entries());
    game.terrainFeatures.register(
      new Wine(at(3, 4).terrain()),
      new Wine(at(2, 5).terrain()),
      new Iron(at(3, 5).terrain())
    );
    [at(3, 4), at(2, 5)].forEach((tile) => new Road(tile, game.rules));

    if (road) {
      [4, 5, 6, 7, 8, 9].forEach((x) => new Road(at(x, 5), game.rules));
    }

    [player, enemy].forEach((one) =>
      [BronzeWorking, IronWorking].forEach((Advance) =>
        game.playerResearch.getByPlayer(one).addAdvance(Advance)
      )
    );

    const spare = (from: Player = player, to: Player = enemy) =>
      Object.fromEntries(
        (choicesOf(from, to, ResourceTerm, game.rules) as ResourceTerm[]).map(
          (term) => [term.resource().name, term.amount()]
        )
      );

    return {
      ...setting,
      dependencies,
      far,
      home,
      theirs,
      spare,
      lend: (
        Resource: typeof TerrainFeature,
        amount: number = 1,
        from: Player = player,
        to: Player = enemy
      ): Agreement => {
        const term = new ResourceTerm(from, to, Resource, amount),
          agreement = new Agreement(from, to, [term], 20, 1);

        expect(checkDeal(new Deal(from, to, term), game.rules)).to.equal(null);
        game.extension(agreements).register(agreement);

        return agreement;
      },
      has: (city: City, Resource: typeof TerrainFeature): number =>
        networkOf(game).sources(city, Resource),
      running: (): number => {
        game.rules.process(TurnStart, player);
        game.rules.process(TurnStart, enemy);

        return game.extension(agreements).length;
      },
    };
  };

  it('should be what a civilization has by its capital, its last one too, for one it is joined to', async (): Promise<void> => {
    const { enemy, player, spare } = await start();

    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    expect(spare(enemy, player)).to.eql({});
    expect((await start({ road: false })).spare()).to.eql({});
  });

  it('should leave the lender’s cities, and reach those joined to the borrower’s capital', async (): Promise<void> => {
    const { at, enemy, far, game, has, home, lend, player, spare, theirs } =
      await start();

    lend(Wine);
    lend(Iron);
    expect([has(home, Wine), has(theirs, Wine), has(far, Wine)]).to.eql([
      1, 1, 0,
    ]);
    expect([has(home, Iron), has(theirs, Iron)]).to.eql([0, 1]);
    expect(luxuriesOf(theirs, game)).to.eql([Wine]);
    expect(cityHas(game)(theirs, Iron, 'network' as any)).to.equal(true);
    expect(cityHas(game)(home, Iron, 'network' as any)).to.equal(false);

    [6, 7, 8, 9, 10, 11].forEach((y) => new Road(at(10, y), game.rules));
    expect(has(far, Wine)).to.equal(1);

    // What is lent can't be again, by either.
    expect(spare()).to.eql({ Wine: 1 });
    expect(spare(enemy, player)).to.eql({});

    // Until it's over.
    const second = lend(Wine);

    expect(luxuriesOf(home, game)).to.eql([]);
    game.extension(agreements).unregister(second);
    expect(has(home, Wine)).to.equal(1);
    game.terrainFeatures.register(new Wine(at(4, 5).terrain()));
    game.turn.increment();
    expect(has(home, Wine)).to.equal(2);
  });

  it('should not be lent to one who couldn’t make it out', async (): Promise<void> => {
    const { enemy, game, spare } = await start(),
      research = game.playerResearch.getByPlayer(enemy),
      known = research.complete();

    known.splice(0, known.length);
    game.playerResearch.unregister(research);
    game.playerResearch.register(
      new (research.constructor as any)(enemy, game.advances, game.rules)
    );
    expect(spare()).to.eql({ Wine: 2 });
  });

  it('should end, with nobody to blame, as it runs out, or can’t get through', async (): Promise<void> => {
    const cut = await start();

    cut.lend(Wine);
    expect(cut.running()).to.equal(1);
    cut.game.tileImprovements.unregister(
      ...cut.game.tileImprovements.getByTile(cut.at(6, 5))
    );
    expect(cut.running()).to.equal(0);
    expect(cut.has(cut.theirs, Wine)).to.equal(0);

    const gone = await start();

    gone.lend(Wine, 2);
    gone.game.terrainFeatures.unregister(
      gone.game.terrainFeatures.getByTerrain(gone.at(3, 4).terrain())[0]
    );
    gone.game.turn.increment();
    expect(gone.running()).to.equal(0);

    // Without a capital there is nowhere for it to go.
    const lost = await start();

    lost.lend(Wine);
    lost.game.cityImprovements.unregister(
      ...lost.game.cityImprovements.getByCity(lost.theirs)
    );
    expect(lost.running()).to.equal(0);
  });

  it('should go by water that either can sail, but not past an enemy’s ship', async (): Promise<void> => {
    const setting = await start({
        road: false,
        terrain: (x) =>
          x === 5 || x === 8 ? Coast : x === 6 || x === 7 ? Sea : Grassland,
      }),
      { addCity, addPlayer, at, dependencies, enemy, game, player, spare } =
        setting,
      ports = [addCity(player, 4, 5), addCity(enemy, 9, 5)];

    game.playerResearch.getByPlayer(enemy).addAdvance(Astronomy);
    new Harbour(ports[0], game.rules);
    // By the same water, but joined to nothing.
    new Harbour(addCity(enemy, 9, 15), game.rules);
    expect(spare()).to.eql({});
    new Harbour(ports[1], game.rules);

    // The enemy's own ships could, which is enough.
    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    expect(spare(enemy, player)).to.eql({});

    const pirate = addPlayer();

    game.interactions.register(new Contact(pirate, enemy, game.rules));
    // A wall of ships, down the middle.
    Array.from(
      { length: 20 },
      (_, y) => new Galley(null, pirate, at(6, y), game.rules)
    );
    game.turn.increment();
    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    game.interactions.register(new Contact(pirate, player, game.rules));

    // Whichever of the two it is an enemy of.
    for (const victim of [enemy, player]) {
      declareWar(dependencies, pirate, victim);
      expect(spare()).to.eql({});
      makePeace(dependencies, pirate, victim);
      expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    }
  });

  it('should go by no road through the land of somebody at war with either', async (): Promise<void> => {
    for (const which of ['player', 'enemy'] as const) {
      const setting = await start(),
        { addCity, addPlayer, dependencies, game, spare } = setting,
        third = addPlayer();

      game.interactions.register(
        new Contact(third, setting.player, game.rules),
        new Contact(third, setting.enemy, game.rules)
      );
      addCity(third, 7, 5);
      drawBorders(game);
      game.turn.increment();
      expect(spare()).to.eql({ Iron: 1, Wine: 2 });
      declareWar(dependencies, third, setting[which]);
      expect(spare()).to.eql({});
    }
  });

  it('should go by air between Airports', async (): Promise<void> => {
    const { far, game, home, spare, theirs } = await start({ road: false });

    new Airport(home, game.rules);
    expect(spare()).to.eql({});
    // In a city that isn't joined to the capital.
    new Airport(far, game.rules);
    expect(spare()).to.eql({});
    new Airport(theirs, game.rules);
    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
  });

  it('should go by road from any city that is joined to the capital some other way', async (): Promise<void> => {
    const { addCity, at, far, game, home, player, spare } = await start({
        road: false,
      }),
      outpost = addCity(player, 7, 12);

    [8, 9].forEach((x) => new Road(at(x, 12), game.rules));
    [6, 7, 8, 9, 10, 11].forEach((y) => new Road(at(10, y), game.rules));
    drawBorders(game);
    game.turn.increment();
    expect(spare()).to.eql({});
    // They have none themselves.
    [home, outpost].forEach((city) => new Airport(city, game.rules));
    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    expect(far.player()).not.to.equal(player);
  });

  it('should know what is lent as it changes, and which of the two can sail', async (): Promise<void> => {
    const { enemy, game, has, home, lend, player, theirs } = await start(),
      end = (agreement: Agreement): void =>
        game.extension(agreements).unregister(agreement),
      counts = () => [Wine, Iron].map((Resource) => has(home, Resource));

    game.terrainFeatures.register(new Wine(theirs.tile().terrain()));
    game.turn.increment();
    expect(counts()).to.eql([2, 1]);

    for (const [loan, expected] of [
      [() => lend(Wine), [1, 1]],
      [() => lend(Wine, 2), [0, 1]],
      [() => lend(Wine), [1, 1]],
      [() => lend(Iron), [2, 0]],
      [() => lend(Wine), [1, 1]],
      [() => lend(Wine, 1, enemy, player), [3, 1]],
    ] as [() => Agreement, number[]][]) {
      const agreement = loan();

      expect(counts()).to.eql(expected);
      end(agreement);
    }

    for (const which of ['player', 'enemy'] as const) {
      const sea = await start({
        road: false,
        terrain: (x) =>
          x === 5 || x === 8 ? Coast : x === 6 || x === 7 ? Sea : Grassland,
      });

      [sea.addCity(sea.player, 4, 5), sea.addCity(sea.enemy, 9, 5)].forEach(
        (city) => new Harbour(city, sea.game.rules)
      );
      expect(sea.spare()).to.eql({});
      // The same turn.
      sea.game.playerResearch.getByPlayer(sea[which]).addAdvance(Astronomy);
      expect(sea.spare()).to.eql({ Iron: 1, Wine: 2 });
    }
  });

  it('should not be lent to an enemy, even by air', async (): Promise<void> => {
    const { dependencies, enemy, game, home, player, spare, theirs } =
      await start({ road: false });

    [home, theirs].forEach((city) => new Airport(city, game.rules));
    expect(spare()).to.eql({ Iron: 1, Wine: 2 });
    declareWar(dependencies, player, enemy);
    expect(spare()).to.eql({});
  });

  it('should be worth the citizens it would make happy, or the cities that could build with it', async (): Promise<void> => {
    const { at, enemy, far, game, home, lend, player, theirs } = await start(),
      worth = (Resource: typeof TerrainFeature, whose: Player = enemy) =>
        worthOf(game, whose, Resource);

    expect(worth(Wine)).to.equal(1);
    expect(worth(Iron)).to.equal(1);
    [6, 7, 8, 9, 10, 11].forEach((y) => new Road(at(10, y), game.rules));
    expect(worth(Wine)).to.equal(2);
    expect(worth(Iron)).to.equal(2);
    // They can't build anything with it yet, nor would the player have any use for more of what they have.
    expect(worth(Oil)).to.equal(0);
    // Nor with Coal, which the Iron Works has to have by it.
    expect(worth(Coal)).to.equal(0);
    expect(valueTo(game, enemy, Oil)).to.equal(2);
    expect(worth(Wine, player)).to.equal(0);

    // With a Marketplace the third kind makes two happy.
    [Dyes, Furs].forEach((Luxury) =>
      game.terrainFeatures.register(new Luxury(at(10, 5).terrain()))
    );
    game.turn.increment();
    expect(worth(Wine)).to.equal(2);
    new Marketplace(theirs, game.rules);
    expect(worth(Wine)).to.equal(3);

    lend(Wine);
    expect(worth(Wine)).to.equal(0);
    // Which would be asked for another all the same.
    expect(valueTo(game, enemy, Wine)).to.equal(3);
    expect(far.player()).to.equal(enemy);

    // Their second kind of two, not a third.
    game.terrainFeatures.register(new Dyes(home.tile().terrain()));
    new Marketplace(home, game.rules);
    game.turn.increment();
    expect(valueTo(game, player, Wine)).to.equal(1);
  });

  it('should not be lent, or borrowed, under an embargo, but for what is lent already', async (): Promise<void> => {
    const { addPlayer, enemy, game, lend, player, running, spare } =
        await start(),
      third = addPlayer(),
      told: Player[][] = [],
      causes = (one: Player, other: Player) =>
        attitudeReasons(game, one, other)
          .filter(({ cause }) => /embargo|trade/.test(cause))
          .map(({ cause, value }) => [cause, value]);

    registerEmbargo(game);
    game.engine.on('player:embargoed', (...players: Player[]) =>
      told.push(players)
    );
    lend(Wine);
    expect(spare()).to.eql({ Iron: 1, Wine: 1 });

    await carryOut(
      new Deal(
        third,
        enemy,
        new EmbargoTerm(third, enemy, player),
        new EmbargoTerm(enemy, third, player)
      ),
      game.rules
    );

    expect(told).to.eql([[third, enemy, player]]);
    expect(spare()).to.eql({});
    game.terrainFeatures.register(
      ...[Dyes, Furs].map(
        (Luxury) =>
          new Luxury(game.cities.getByPlayer(enemy)[0].tile().terrain())
      )
    );
    game.turn.increment();
    expect(spare(enemy, player)).to.eql({});
    // The loan and the embargo.
    expect(running()).to.equal(2);

    // The one it's on minds, and the two who agreed on it like each other a little more.
    expect(causes(player, enemy)).to.eql([['embargoed-us', 10]]);
    expect(causes(player, third)).to.eql([['embargoed-us', 10]]);
    expect(causes(enemy, player)).to.eql([]);
    expect(causes(enemy, third)).to.eql([['embargo', -1]]);
  });

  it('should warm the two to each other, once', async (): Promise<void> => {
    const { enemy, game, lend, player } = await start(),
      feelings = (one: Player, other: Player) =>
        attitudeReasons(game, one, other)
          .filter(({ cause }) => ['resource', 'trade'].includes(cause))
          .map(({ cause, value }) => [cause, value]);

    expect(feelings(enemy, player)).to.eql([]);
    lend(Wine);
    lend(Iron);
    expect(feelings(enemy, player)).to.eql([['resource', -5]]);
    expect(feelings(player, enemy)).to.eql([['resource', -5]]);
  });

  it('should say what a player has of each resource they know of', async (): Promise<void> => {
    const { at, game, lend, player, enemy } = await start(),
      of = (name: string, one: Player = player) =>
        holdingsOf(one, game).find(({ resource }) => resource === name);

    expect(of('Wine')).to.deep.equal({
      resource: 'Wine',
      kind: 'luxury',
      held: 2,
      lent: 0,
      borrowed: 0,
      unjoined: [],
      ranOut: [],
    });
    // Nobody knows of Oil yet, and a bonus isn't counted.
    expect([of('Oil'), of('Wheat')]).to.deep.equal([undefined, undefined]);

    lend(Wine);
    expect([of('Wine')!.held, of('Wine')!.lent]).to.deep.equal([1, 1]);
    expect([
      of('Wine', enemy)!.held,
      of('Wine', enemy)!.borrowed,
    ]).to.deep.equal([1, 1]);

    // In their land, with no road to it.
    game.terrainFeatures.register(new Dyes(at(2, 4).terrain()));
    expect([of('Dyes')!.held, of('Dyes')!.unjoined]).to.deep.equal([
      0,
      [{ x: 2, y: 4 }],
    ]);
  });

  it('should keep in mind what ran out, for whoever had it and knew of it', async (): Promise<void> => {
    const { at, game, player, enemy } = await start();

    noteRanOut(Iron, at(3, 5), game);
    // They can't make Oil out, and nobody has the land there.
    noteRanOut(Oil, at(3, 5), game);
    noteRanOut(Iron, at(6, 15), game);

    const turn = game.turn.value();

    expect(ranOutOf(player, game)).to.deep.equal([{ resource: 'Iron', turn }]);
    expect(ranOutOf(enemy, game)).to.deep.equal([]);
    expect(
      holdingsOf(player, game).find(({ resource }) => resource === 'Iron')!
        .ranOut
    ).to.deep.equal([turn]);
  });
});
