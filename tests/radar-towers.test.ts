import { Setting, setUp } from './lib/game';
import { ActiveUnit } from '@civ-clone/library-unit/PlayerActions';
import { AdvancedFlight } from '../science/Advances';
import BasePathFinder from '@civ-clone/simple-world-path/BasePathFinder';
import { Client } from '@civ-clone/core-client/Client';
import { Coast, Grassland } from '../world/Terrains';
import { RadarTower } from '../structures/Structures';
import RadarTowers from '../computer-player/Strategies/RadarTowers';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Warrior, Workers } from '../unit/Units';
import drawBorders from '../culture/lib/borders';
import { expect } from 'chai';
import { makePeace } from '@civ-clone/base-diplomacy/lib/declareWar';
import registerGoTo from '@civ-clone/base-unit-action-goto/registerRules';

describe('computer players’ Radar Towers', function (): void {
  this.timeout(20000);

  // A player with one city six tiles from an enemy's and one far from it.
  const atTheFront = async (
    terrain?: Parameters<typeof setUp>[0],
    known = true
  ) => {
    const setting: Setting = await setUp(terrain),
      { game, player, enemy, at, addCity } = setting,
      strategy = game.strategies
        .entries()
        .find((one): one is RadarTowers => one instanceof RadarTowers)!;

    addCity(player, 3, 15);
    addCity(player, 5, 4);
    addCity(enemy, 11, 4);
    registerGoTo(game);
    game.pathFinders.register(BasePathFinder);

    if (known) {
      game.playerResearch.getByPlayer(player).addAdvance(AdvancedFlight);
    }

    drawBorders(game);

    return {
      ...setting,
      act: (unit: Workers): boolean =>
        strategy.handles(new ActiveUnit(player, unit)) &&
        strategy.attempt(new ActiveUnit(player, unit)),
      towers: (): string[] =>
        game.tileImprovements
          .entries()
          .filter((one) => one instanceof RadarTower)
          .map((one) => `${one.tile().x()},${one.tile().y()}`),
      turn: (): void => {
        game.turn.increment();
        game.rules.process(TurnStart, player);
      },
      workers: (x: number, y: number): Workers =>
        new Workers(null, player, at(x, y), game.rules),
    };
  };

  it('should be put up beside the city nearest the enemy, by one of their workers', async (): Promise<void> => {
    const { act, towers, turn, workers } = await atTheFront(),
      units = [workers(5, 4), workers(5, 4)];

    for (let i = 0; i < 6 && towers().length === 0; i++) {
      units.forEach((unit) => !unit.destroyed() && !unit.busy() && act(unit));
      turn();
    }

    expect(towers().length).to.equal(1);
    expect(units.map((unit) => unit.destroyed())).to.eql([true, false]);

    const [x, y] = towers()[0].split(',').map(Number);

    expect(Math.max(Math.abs(x - 5), Math.abs(y - 4))).to.equal(1);

    // That city is helped now, and the other is too far away.
    workers(5, 4);
    expect(act(units[1])).to.equal(false);
  });

  it('should not have two at it at once', async (): Promise<void> => {
    const { act, game, workers } = await atTheFront(),
      [one, two] = [workers(5, 7), workers(5, 7)],
      goes = (): unknown[] =>
        game.strategyNotes
          .entries()
          .filter((note) => note.key().includes('radar-tower'))
          .map((note) => note.value().workers === one);

    expect(act(one)).to.equal(true);
    expect(act(two)).to.equal(false);
    expect(goes()).to.eql([true]);
  });

  it('should not cost them their last workers', async (): Promise<void> => {
    const { act, workers } = await atTheFront();

    expect(act(workers(5, 4))).to.equal(false);
  });

  it('should wait for the advance, and for a war', async (): Promise<void> => {
    const early = await atTheFront(undefined, false);

    early.workers(5, 4);
    expect(early.act(early.workers(5, 4))).to.equal(false);

    const { act, enemy, game, player, workers } = await atTheFront();

    workers(5, 4);
    makePeace(
      {
        interactionRegistry: game.interactions,
        ruleRegistry: game.rules,
      } as any,
      player,
      enemy
    );
    expect(act(workers(5, 4))).to.equal(false);
  });

  it('should be given up on with an enemy beside the place, or over the sea', async (): Promise<void> => {
    const { act, at, enemy, game, workers } = await atTheFront();

    workers(5, 7);
    [
      [4, 2],
      [6, 2],
      [4, 6],
      [6, 6],
    ].forEach(([x, y]) => new Warrior(null, enemy, at(x, y), game.rules));
    [
      [3, 4],
      [7, 4],
    ].forEach(([x, y]) => new Warrior(null, enemy, at(x, y), game.rules));
    expect(act(workers(5, 8))).to.equal(false);

    const apart = await atTheFront((x, y) =>
      x >= 14 || y === 9 || y === 0 ? Coast : Grassland
    );

    apart.workers(3, 15);
    expect(apart.act(apart.workers(3, 15))).to.equal(false);
  });

  it('should be nothing a person’s workers do of their own accord', async (): Promise<void> => {
    const { act, game, player, workers } = await atTheFront();

    workers(5, 4);
    game.clients.register(new Client(player));
    expect(act(workers(5, 4))).to.equal(false);
  });
});
