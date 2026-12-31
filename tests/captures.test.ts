import { Contact } from '../diplomacy/Interactions';
import { Alphabet, Pottery } from '../science/Advances';
import { Archer, Spearman, Warrior } from '../unit/Units';
import { Unhappiness } from '../city-happiness/Yields';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import { Food } from '../world/Yields';
import { Game } from '@civ-clone/core-game';
import { GreatLibrary } from '../wonder/Wonders';
import Player from '@civ-clone/core-player/Player';
import { expect } from 'chai';
import { foreigners } from '../culture/Foreigners';
import { getRules as born } from '../city-happiness/Rules/City/yield';
import { getRules as resistance } from '../culture/Rules/City/resistance';
import { promotionChance } from '../unit/Rules/Unit/combat';
import { setUp } from './lib/game';
import { sharedAtTurnStart } from '../wonder/Rules/Player/research-complete';
import { sharesOf } from '../game-end/lib/victory';
import { wins } from '../unit/lib/battles';
import wonderTable from '../wonder/wonderTable';

const people = (game: Game, city: City): [Player, number, number][] =>
  game
    .extension(foreigners)
    .getByCity(city)
    .filter((entry) => entry.citizens() > 0)
    .map((entry) => [entry.player(), entry.citizens(), entry.resisting()]);

describe('taking cities', function (): void {
  this.timeout(20000);

  it("should leave a city's people resisting who took it, and glad of who takes it back", async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp(),
      city = addCity(player, 5, 5, 8);

    // Neither civilization is beaten with it.
    addCity(player, 5, 12);
    addCity(enemy, 10, 12);

    city.capture(enemy);
    expect(people(game, city).length).to.equal(1);

    const [[whose, citizens, resisting]] = people(game, city);

    expect(whose === player).to.equal(true);
    expect([citizens, resisting]).to.eql([7, 7]);

    city.capture(player);
    expect(people(game, city).map(([, ...counts]) => counts)).to.eql([]);
  });

  it('should count nobody of a city destroyed among the people of the world', async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp();

    addCity(player, 5, 5, 4);
    addCity(enemy, 10, 5, 4);
    addCity(enemy, 10, 12, 8).destroy();

    expect(sharesOf(player, game)[1]).to.equal(0.5);
  });

  it('should not have those who resist work, or be what makes the rest unhappy', async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp(),
      city = addCity(player, 5, 5, 4),
      entry = game.extension(foreigners).forPlayer(city, enemy),
      unhappy = (): number =>
        born(game)
          .filter((rule: any) => rule.validate(city, []))
          .flatMap((rule: any) => rule.process(city, []))
          .filter((face: any) => face instanceof Unhappiness)
          .reduce((total: number, face: any) => total + face.value(), 0),
      before = unhappy();

    entry.setCitizens(2);
    entry.setResisting(2);
    expect(unhappy()).to.equal(Math.max(0, before - 2));

    const [rule] = resistance(game) as any[],
      own = city
        .tile()
        .yields(player)
        .filter((tileYield) => tileYield instanceof Food)
        .reduce((total, tileYield) => total + tileYield.value(), 0),
      lost = rule
        .process(city, [new Food(own + 6)])
        .filter((cityYield: any) => cityYield instanceof Food);

    expect(lost.map((food: any) => food.value())).to.eql([-3]);
  });
});

describe('promotion', function (): void {
  this.timeout(20000);

  it('should be no surer after a win that has brought one', async (): Promise<void> => {
    const { game, player, enemy, at, roll } = await setUp(),
      archer = new Archer(null, player, at(5, 5), game.rules),
      beaten = new Warrior(null, enemy, at(6, 5), game.rules);

    new Spearman(null, enemy, at(9, 9), game.rules);
    expect(promotionChance(archer, beaten, game)).to.be.greaterThan(0);
    roll(0);

    const attack = archer
      .actions(beaten.tile())
      .find((action) => action.constructor.name === 'Attack')!;

    archer.action(attack);
    expect(beaten.destroyed()).to.equal(true);
    expect(wins.of(archer, game)).to.equal(0);
  });
});

describe('the Great Library', function (): void {
  this.timeout(20000);

  it('should give what two others knew before it was built', async (): Promise<void> => {
    const { game, player, enemy, addPlayer, addCity } = await setUp(),
      third = addPlayer(),
      city = addCity(player, 5, 5),
      research = game.playerResearch.getByPlayer(player),
      turn = (): void =>
        sharedAtTurnStart(wonderTable, game).forEach((rule: any) =>
          rule.process(player)
        );

    [enemy, third].forEach((other) =>
      game.playerResearch.getByPlayer(other).addAdvance(Pottery)
    );
    game.playerResearch.getByPlayer(enemy).addAdvance(Alphabet);
    turn();
    expect(research.completed(Pottery)).to.equal(false);

    const library = new GreatLibrary(city, game.rules);

    if (!game.wonders.entries().includes(library)) {
      game.wonders.register(library);
    }

    turn();
    // Those its owner has yet to meet don't count.
    expect(research.completed(Pottery)).to.equal(false);

    game.interactions.register(new Contact(player, third, game.rules));
    turn();
    expect(research.completed(Pottery)).to.equal(true);
    expect(research.completed(Alphabet)).to.equal(false);
  });
});
