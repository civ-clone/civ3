import { Setting, setUp } from './lib/game';
import AfterTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/AfterTurn';
import Agents from '../computer-player/Strategies/Agents';
import City from '@civ-clone/core-city/City';
import { Gold } from '../city/Yields';
import { IntelligenceAgency } from '../wonder/SmallWonders';
import { MissionOutcome } from '../espionage/lib/orders';
import { Palace } from '../city-improvement/CityImprovements';
import PlantedSpy from '../espionage/Records/PlantedSpy';
import Player from '@civ-clone/core-player/Player';
import { Mathematics, Writing } from '../science/Advances';
import UpgradeUnits from '@civ-clone/base-unit-action-upgrade/Strategies/UpgradeUnits';
import { Spearman, Swordman } from '../unit/Units';
import Unit from '@civ-clone/core-unit/Unit';
import CountsForConquest from '@civ-clone/base-game-end/Rules/CountsForConquest';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Contact } from '../diplomacy/Interactions';
import Client from '@civ-clone/core-client/Client';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { remember } from '../diplomacy/lib/attitude';

type Computer = Setting & {
  home: City;
  capital: City;
  guard: Unit;
  hold: (gold: number) => void;
  /** Has it end a turn, and gives what it sent an agent to do. */
  turn: () => string[];
};

const computer = async (): Promise<Computer> => {
  const setting = await setUp(),
    { game, player, enemy, addCity } = setting,
    home = addCity(player, 1, 5),
    capital = addCity(enemy, 11, 5, 4),
    outcomes: MissionOutcome[] = [],
    guard = new Spearman(null, player, home.tile(), game.rules),
    agents = new Agents(game);

  game.cityImprovements.register(
    new Palace(home, game.rules),
    new Palace(capital, game.rules)
  );
  game.units.register(guard);
  makePeace(dependenciesOf(game), player, enemy);
  game.playerResearch.getByPlayer(player).addAdvance(Writing);
  game.engine.on(
    'player:agent-sent',
    (_by: Player, _to: Player, outcome: MissionOutcome) =>
      outcomes.push(outcome)
  );

  return {
    ...setting,
    home,
    capital,
    guard,
    hold: (gold) =>
      game.playerTreasuries.getByPlayerAndType(player, Gold).set(gold),
    turn: () => {
      outcomes.splice(0);
      agents.attempt(new AfterTurn(player, player));

      return outcomes.map(({ mission }) => mission);
    },
  };
};

describe("computer players' agents", function (): void {
  this.timeout(20000);

  it('should open an embassy with some of the gold it keeps back', async (): Promise<void> => {
    const { hold, roll, turn } = await computer();

    roll(0.99);
    // 34 for the embassy, and half of the 35 it keeps for its one city.
    hold(51);
    expect(turn()).to.deep.equal([]);
    hold(52);
    expect(turn()).to.deep.equal(['embassy']);
    // One is enough.
    hold(1000);
    expect(turn()).to.deep.equal([]);
  });

  it('should only now and then send an agent, and against nobody it gets on with', async (): Promise<void> => {
    const { game, player, enemy, hold, roll, turn } = await computer();

    roll(0);
    hold(10000);
    game.playerResearch.getByPlayer(enemy).addAdvance(Mathematics);
    game.playerResearch
      .getByPlayer(enemy)
      .addAdvance(game.playerResearch.getByPlayer(player).available()[0]);
    expect(turn()).to.deep.equal(['embassy']);
    expect(turn()).to.deep.equal([]);

    remember(game, player, enemy, 'agent-caught', 40);
    roll(0.1);
    expect(turn()).to.deep.equal([]);
    roll(0.09);
    expect(turn()).to.deep.equal(['steal-technology']);
  });

  it('should send none against somebody stronger, but in a war', async (): Promise<void> => {
    const { game, player, enemy, at, hold, roll, turn } = await computer();

    roll(0);
    hold(10000);
    game.playerResearch
      .getByPlayer(enemy)
      .addAdvance(game.playerResearch.getByPlayer(player).available()[0]);
    turn();
    remember(game, player, enemy, 'agent-caught', 40);
    game.units.register(new Swordman(null, enemy, at(11, 5), game.rules));
    expect(turn()).to.deep.equal([]);

    declareWar(dependenciesOf(game), player, enemy);
    // The embassy is closed, and there is no spy.
    expect(turn()).to.deep.equal([]);
    game.interactions.register(
      new PlantedSpy(player, enemy, game.rules, game.turn)
    );
    expect(turn()).to.deep.equal(['steal-technology']);
  });

  it('should send none against somebody it has an agreement with', async (): Promise<void> => {
    const { game, player, enemy, hold, roll, turn } = await computer();

    roll(0);
    hold(10000);
    game.playerResearch
      .getByPlayer(enemy)
      .addAdvance(game.playerResearch.getByPlayer(player).available()[0]);
    turn();
    remember(game, player, enemy, 'agent-caught', 40);

    const agreement = new Agreement(
      player,
      enemy,
      [new RightOfPassageTerm(player, enemy)],
      20,
      1
    );

    game.extension(agreements).register(agreement);
    expect(turn()).to.deep.equal([]);
    game.extension(agreements).unregister(agreement);
    expect(turn()).to.deep.equal(['steal-technology']);
  });

  it('should pay its units and guard its cities first', async (): Promise<void> => {
    const { game, player, addPlayer, at, guard, hold, turn } = await computer(),
      other = addPlayer(),
      more = Array.from(
        { length: 40 },
        () => new Spearman(null, player, at(1, 5), game.rules)
      );

    game.units.register(...more);
    hold(60);
    expect(turn()).to.deep.equal([]);
    more.forEach((unit) => game.units.unregister(unit));
    game.units.unregister(guard);
    game.interactions.register(new Contact(player, other, game.rules));
    declareWar(dependenciesOf(game), player, other);
    expect(turn()).to.deep.equal([]);
    game.units.register(guard);
    expect(turn()).to.deep.equal(['embassy']);
  });

  it('should wait for no guard at peace', async (): Promise<void> => {
    const { game, guard, hold, turn } = await computer();

    hold(60);
    game.units.unregister(guard);
    expect(turn()).to.deep.equal(['embassy']);
  });

  it('should have nothing to do with whoever is kept out of the contest', async (): Promise<void> => {
    const { game, enemy, hold, turn } = await computer();

    hold(1000);
    game.rules.register(
      new CountsForConquest(
        'test:counts-for-conquest',
        new Criterion((player: Player): boolean => player === enemy),
        new Effect((): boolean => false)
      )
    );
    expect(turn()).to.deep.equal([]);
  });

  it('should leave a person’s gold, and whoever has none, alone', async (): Promise<void> => {
    const { game, player, hold, turn } = await computer(),
      person = await computer();

    hold(1000);
    game.playerTreasuries.unregister(
      ...game.playerTreasuries.getByPlayer(player)
    );
    expect(turn()).to.deep.equal([]);

    person.hold(1000);
    person.game.clients.register(new Client(person.player));
    expect(person.turn()).to.deep.equal([]);
  });

  it('should plant a spy first, once it can', async (): Promise<void> => {
    const { game, player, enemy, home, hold, roll, turn } = await computer();

    roll(0);
    hold(10000);
    turn();
    remember(game, player, enemy, 'agent-caught', 40);
    game.cityImprovements.register(new IntelligenceAgency(home, game.rules));
    expect(turn()).to.deep.equal(['plant-spy']);
  });

  it('should do so before its gold goes on anything else', async (): Promise<void> => {
    const { game, player } = await computer(),
      asked = game.strategies
        .ordered(new AfterTurn(player, player))
        .map((strategy) => strategy.constructor);

    expect(asked.indexOf(Agents)).to.equal(0);
    expect(asked.indexOf(UpgradeUnits)).to.equal(asked.length - 1);
  });
});
