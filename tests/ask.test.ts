import { CeremonialBurial, Philosophy } from '../science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import Client from '@civ-clone/core-client/Client';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import BuildingComplete from '@civ-clone/core-city-build/Rules/BulidingComplete';
import { TheoryOfEvolution, UnitedNations } from '../wonder/Wonders';
import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import {
  CITY_CULTURE,
  TURNS_AFTER_DECLINING,
  TURNS_BETWEEN_ELECTIONS,
  elected,
  standingOn,
} from '../game-end/lib/victory';
import Elections, { elections } from '../game-end/Elections';
import { expect } from 'chai';
import learnFree from '../science/lib/freeAdvance';
import OwedAdvance, {
  owedAdvances,
} from '@civ-clone/base-science-free-advance/OwedAdvance';
import { setUp } from './lib/game';
import Vote, { votes } from '../game-end/Vote';

/** A person, who is asked and answers when the test does. */
class Person extends Client {
  asked: { key: string; choices: any[]; answer: (choice: any) => void }[] = [];

  chooseFromList(meta: ChoiceMeta<any>): Promise<any> {
    // Asked about each city they take, which isn't what is looked for here.
    if (meta.key() === 'city.raze') {
      return Promise.resolve(null);
    }

    return new Promise((resolve) =>
      this.asked.push({
        key: meta.key(),
        choices: meta.choices().map((choice) => choice.value()),
        answer: resolve,
      })
    );
  }
}

describe('what a person is asked', function (): void {
  this.timeout(20000);

  const settle = (): Promise<void> =>
      new Promise((resolve) => setTimeout(resolve, 0)),
    asPerson = (game: Game, player: Player): Person => {
      const client = new Person(player);

      game.clients.unregister(...game.clients.getBy('player', player));
      game.clients.register(client);

      return client;
    },
    known = (game: Game, player: Player): number =>
      game.playerResearch.getByPlayer(player).complete().length;

  it('should be each advance they are given, one at a time', async (): Promise<void> => {
    const { game, player } = await setUp(),
      { asked } = asPerson(game, player),
      research = game.playerResearch.getByPlayer(player),
      before = known(game, player);

    learnFree(game, research, 2);
    learnFree(game, research);
    expect(asked.map(({ key }) => key)).to.deep.equal([
      'research.free-advance',
    ]);
    expect(asked[0].choices).to.have.members(research.available());
    expect(known(game, player)).to.equal(before);

    for (let i = 0; i < 3; i++) {
      const [choice] = asked[i].choices.slice(-1);

      asked[i].answer(choice);
      await settle();
      expect(research.completed(choice)).to.equal(true);
      expect(known(game, player)).to.equal(before + i + 1);
    }

    expect(asked).to.have.length(3);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be asked again when it is learned meanwhile, and after a load', async (): Promise<void> => {
    const { game, player } = await setUp(),
      first = asPerson(game, player),
      research = game.playerResearch.getByPlayer(player);

    learnFree(game, research);

    const [choice] = first.asked[0].choices as (typeof Advance)[];

    research.addAdvance(choice);
    first.asked[0].answer(choice);
    await settle();
    expect(first.asked).to.have.length(2);
    expect(first.asked[1].choices).not.to.include(choice);

    // Nothing more while the question is open.
    game.rules.process(TurnStart, player);
    expect(first.asked).to.have.length(2);

    // As a loaded game has it: what is owed, and nobody asked yet.
    game
      .extension(owedAdvances)
      .unregister(...game.extension(owedAdvances).entries());
    game.extension(owedAdvances).register(new OwedAdvance(player, 1));
    game.rules.process(TurnStart, player);
    expect(first.asked).to.have.length(3);
  });

  it('should come with Philosophy, for the first to learn it', async (): Promise<void> => {
    const { game, player, enemy } = await setUp(),
      { asked } = asPerson(game, player);

    game.playerResearch.getByPlayer(player).addAdvance(Philosophy);
    expect(asked.map(({ key }) => key)).to.deep.equal([
      'research.free-advance',
    ]);

    const before = known(game, enemy);

    game.playerResearch.getByPlayer(enemy).addAdvance(Philosophy);
    expect(known(game, enemy)).to.equal(before + 1);
  });

  it('should be asked of nobody who is out of the game', async (): Promise<void> => {
    const { game, player } = await setUp(),
      { asked } = asPerson(game, player),
      before = known(game, player);

    learnFree(game, game.playerResearch.getByPlayer(player), 2);
    game.players.unregister(player);
    asked[0].answer(asked[0].choices[0]);
    await settle();
    expect(known(game, player)).to.equal(before);
    expect(asked).to.have.length(1);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be kept with a saved game', async (): Promise<void> => {
    const { game } = await setUp();

    // A class that a game doesn't know has the whole save fail to load.
    [Elections, OwedAdvance, Vote].forEach((Type) =>
      expect(game.classes.has(Type.name)).to.equal(true)
    );
    expect(
      [owedAdvances, votes, elections].map(({ disposition }) => disposition)
    ).to.deep.equal(['state', 'state', 'state']);
  });

  it('should be none of what a Scientific civilization learns with a new era', async (): Promise<void> => {
    const { game, player } = await setUp(),
      { asked } = asPerson(game, player),
      research = game.playerResearch.getByPlayer(player),
      before = known(game, player);

    learnFree(game, research, 1, () => true);
    expect(asked).to.have.length(0);
    expect(known(game, player)).to.equal(before + 1);
  });

  it('should be both advances of the Theory of Evolution', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      { asked } = asPerson(game, player),
      cityBuild = game.cityBuilds.getByCity(addCity(player, 2, 2)),
      wonder = new TheoryOfEvolution(cityBuild.city(), game.rules);

    game.rules.process(BuildingComplete, cityBuild, wonder);
    expect(asked).to.have.length(1);
    expect(game.extension(owedAdvances).entries()[0].count()).to.equal(2);
  });

  it('should have a computer player take what it is learning', async (): Promise<void> => {
    const { game, enemy } = await setUp(),
      research = game.playerResearch.getByPlayer(enemy);

    research.research(CeremonialBurial);
    learnFree(game, research);
    expect(research.completed(CeremonialBurial)).to.equal(true);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be whom they vote for, on the turn after an election is called', async (): Promise<void> => {
    const { game, player, enemy, addCity, addPlayer } = await setUp(),
      host = addPlayer(),
      { asked } = asPerson(game, player),
      wins = (): Player | null => elected(game.turn.value(), game);

    // The two others have the land and the people between them.
    addCity(player, 2, 2);
    addCity(enemy, 6, 12, 6);

    const city = addCity(host, 10, 4, 6);

    game.turn.set(TURNS_BETWEEN_ELECTIONS);
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, host);
    game.turn.set(TURNS_BETWEEN_ELECTIONS + 1);
    game.rules.process(TurnStart, player);
    expect(asked).to.have.length(0);

    // A computer player who has them always holds one.
    game.wonders.register(new UnitedNations(city, game.rules));
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, host);
    await settle();
    expect(asked).to.have.length(0);
    expect(wins()).to.equal(null);

    game.turn.set(TURNS_BETWEEN_ELECTIONS + 2);
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, enemy);
    expect(asked).to.have.length(1);
    expect(asked[0].choices).to.have.members([host, enemy, null]);
    expect(wins()).to.equal(null);

    asked[0].answer(host);
    await settle();
    expect(wins() === host).to.equal(true);

    // Nor is one who stands asked, nor whoever holds elections about the next so soon.
    const stands = asPerson(game, host);

    game.rules.process(TurnStart, host);
    expect(stands.asked).to.have.length(0);
    game.clients.unregister(...game.clients.getBy('player', host));

    // It holds for that election alone.
    game.rules.process(TurnStart, player);
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2);
    game.rules.process(TurnStart, host);
    await settle();
    expect(elected(game.turn.value() + 1, game)).to.equal(null);
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2 + 1);
    game.rules.process(TurnStart, host);
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2 + 2);
    expect(wins()).to.equal(null);
    game.rules.process(TurnStart, player);
    asked[2].answer(enemy);
    await settle();
    expect(wins() === enemy).to.equal(true);

    // Nor does an answer that comes after its own.
    asked[1].answer(null);
    await settle();
    expect(wins() === enemy).to.equal(true);

    // Another person's vote is their own.
    const other = addPlayer(),
      second = asPerson(game, other);

    expect(wins()).to.equal(null);
    game.rules.process(TurnStart, other);
    second.asked[0].answer(host);
    await settle();
    expect(wins()).to.equal(null);
    game.rules.process(TurnStart, player);
    asked[3].answer(null);
    await settle();
    expect(wins()).to.equal(null);
    expect(
      game
        .extension(votes)
        .entries()
        .map((vote) => vote.voter())
    ).to.deep.equal([other]);

    // That it came to nothing is told, with who stood and every vote: one each for those who stand, and one more.
    const told: any[][] = [];

    game.engine.on('united-nations:inconclusive', (...args: any[]): void => {
      told.push(args);
    });
    game.rules.process(End, game.turn);
    expect(told).to.have.length(1);
    expect(told[0][0]).to.have.members([host, enemy]);
    expect(
      [host, enemy, null].map(
        (player) => told[0][1].filter((vote: any) => vote === player).length
      )
    ).to.deep.equal([2, 1, 1]);

    // No election, no word.
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2 + 3);
    game.rules.process(End, game.turn);
    expect(told).to.have.length(1);

    // Nor is it where somebody wins that turn, by another ending here: a city has the culture for it.
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2 + 2);
    game.extension(cultureStores).forCity(city).add(CITY_CULTURE);
    game.rules.process(End, game.turn);
    expect(game.gameResult.get()).to.not.equal(null);
    expect(told).to.have.length(1);

    // Whoever plays on is asked nothing of votes, which could elect nobody.
    const before = asked.length;

    game.rules.process(TurnStart, player);
    await settle();
    expect(asked).to.have.length(before);
  });

  it('should be whether to hold an election, where they founded the United Nations', async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp(),
      { asked } = asPerson(game, player),
      city = addCity(player, 2, 2, 6),
      start = async (turn: number, who = player): Promise<void> => {
        game.turn.set(turn);
        game.rules.process(TurnStart, who);
        await settle();
      },
      heldOn = (turn: number): boolean => standingOn(turn, game).length > 0,
      wonder = new UnitedNations(city, game.rules);

    // Each has a city left when the other takes one.
    addCity(player, 10, 4, 2);
    // Too large for the other to stand but as their founder.
    addCity(enemy, 6, 12, 30);
    game.wonders.register(wonder);

    await start(5);
    expect(asked.map(({ key }) => key)).to.deep.equal([
      'united-nations.hold-election',
    ]);
    expect(asked[0].choices).to.deep.equal([false, true]);

    // Not twice at once, and there's no election until they say so.
    await start(6);
    expect(asked).to.have.length(1);
    expect(heldOn(6) || heldOn(7)).to.equal(false);

    // Nobody there to say: they're asked on their next turn, and refuse.
    asked[0].answer(null);
    await settle();
    expect(asked).to.have.length(1);
    await start(6);
    expect(asked).to.have.length(2);
    asked.shift();

    asked[0].answer(false);
    await settle();
    await start(6 + TURNS_AFTER_DECLINING - 1);
    expect(asked).to.have.length(1);

    const next = 6 + TURNS_AFTER_DECLINING;

    await start(next);
    expect(asked).to.have.length(2);
    asked[1].answer(true);
    await settle();
    expect([next, next + 1, next + 2].map(heldOn)).to.deep.equal([
      false,
      true,
      false,
    ]);

    await start(next + TURNS_BETWEEN_ELECTIONS - 1);
    expect(asked).to.have.length(2);
    await start(next + TURNS_BETWEEN_ELECTIONS);
    expect(asked).to.have.length(3);

    // It's still theirs to call when another has the city, and they stand in it.
    game.cityGrowth.getByCity(city).grow();
    city.capture(enemy);
    await start(game.turn.value(), enemy);
    expect(city.player() === enemy && !city.destroyed()).to.equal(true);
    asked[2].answer(true);
    await settle();
    expect(standingOn(game.turn.value() + 1, game).includes(player)).to.equal(
      true
    );

    // With the United Nations lost, nobody votes, or is asked to.
    game.wonders.unregister(wonder);
    expect(heldOn(game.turn.value() + 1)).to.equal(false);
    await start(game.turn.value() + TURNS_BETWEEN_ELECTIONS);
    expect(asked).to.have.length(3);
  });

  it('should be asked of whoever has the United Nations once their founder is gone', async (): Promise<void> => {
    const { game, player, enemy, addCity } = await setUp(),
      { asked } = asPerson(game, player),
      city = addCity(enemy, 6, 12, 6);

    addCity(player, 2, 2, 6);
    addCity(enemy, 10, 4, 2);
    game.wonders.register(new UnitedNations(city, game.rules));
    game.turn.set(5);
    game.rules.process(TurnStart, enemy);
    city.capture(player);
    game.turn.set(5 + TURNS_BETWEEN_ELECTIONS);
    game.rules.process(TurnStart, player);
    expect(asked).to.have.length(0);

    game.playerWorlds.unregister(game.playerWorlds.getByPlayer(enemy));
    game.rules.process(TurnStart, player);
    expect(asked).to.have.length(1);
    asked[0].answer(true);
    await settle();
    expect(
      game.extension(elections).entries()[0].founder() === player
    ).to.equal(true);
  });

  it('should hold nobody up when the founder never answers', async (): Promise<void> => {
    const { game, player, enemy, addCity, addPlayer } = await setUp(),
      { asked } = asPerson(game, player),
      theirs = asPerson(game, enemy).asked,
      other = addPlayer(),
      city = addCity(player, 2, 2, 6),
      [current] = ((): Elections[] => {
        game.wonders.register(new UnitedNations(city, game.rules));
        game.turn.set(5);
        game.rules.process(TurnStart, player);

        return game.extension(elections).entries();
      })();

    addCity(player, 10, 4, 2);
    // Neither has the people or the land to stand but as the founder.
    addCity(enemy, 6, 12, 1);
    addCity(other, 2, 12, 60);
    expect(asked).to.have.length(1);

    // Away, so that the computer calls one for them. What they say later changes nothing.
    game.clients.unregister(...game.clients.getBy('player', player));
    game.rules.process(TurnStart, player);
    await settle();
    expect(current.held()).to.equal(6);
    asked[0].answer(false);
    await settle();
    expect([current.held(), current.due()]).to.deep.equal([
      6,
      5 + TURNS_BETWEEN_ELECTIONS,
    ]);

    // Asked again when the next is due, and out of the game before they say: it's for whoever has the city.
    game.clients.register(new Person(player));

    const [again] = game.clients.getBy('player', player) as Person[];

    game.turn.set(current.due());
    game.rules.process(TurnStart, player);
    expect(again.asked).to.have.length(1);
    game.cityGrowth.getByCity(city).grow();
    city.capture(enemy);
    game.playerWorlds.unregister(game.playerWorlds.getByPlayer(player));
    game.rules.process(TurnStart, enemy);
    expect(theirs.map(({ key }) => key)).to.deep.equal([
      'united-nations.hold-election',
    ]);
    theirs[0].answer(true);
    await settle();
    expect(current.held()).to.equal(game.turn.value() + 1);
    again.asked[0].answer(false);
    await settle();
    expect(current.held()).to.equal(game.turn.value() + 1);
  });

  it('should have whoever has the city stand once the founder is gone, even as the vote is held', async (): Promise<void> => {
    const { game, player, enemy, addCity, addPlayer } = await setUp(),
      large = addPlayer(),
      larger = addPlayer(),
      city = addCity(enemy, 6, 12, 6);

    addCity(enemy, 10, 4, 2);
    addCity(player, 2, 2, 1);
    addCity(large, 2, 12, 60);
    addCity(larger, 10, 12, 60);
    game.wonders.register(new UnitedNations(city, game.rules));
    game.turn.set(5);
    game.rules.process(TurnStart, enemy);
    await settle();
    city.capture(player);
    expect(standingOn(6, game).includes(player)).to.equal(false);
    game.playerWorlds.unregister(game.playerWorlds.getByPlayer(enemy));
    expect(standingOn(6, game).includes(player)).to.equal(true);
  });
});
