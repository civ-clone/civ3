import { CeremonialBurial, Philosophy } from '../science/Advances';
import Advance from '@civ-clone/core-science/Advance';
import ChoiceMeta from '@civ-clone/core-client/ChoiceMeta';
import Client from '@civ-clone/core-client/Client';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { UnitedNations } from '../wonder/Wonders';
import { TURNS_BETWEEN_ELECTIONS, elected } from '../game-end/lib/victory';
import { expect } from 'chai';
import learnFree from '../science/lib/freeAdvance';
import OwedAdvance, { owedAdvances } from '../science/OwedAdvance';
import { setUp } from './lib/game';
import { votes } from '../game-end/Vote';

/** A person, who is asked and answers when the test does. */
class Person extends Client {
  asked: { key: string; choices: any[]; answer: (choice: any) => void }[] = [];

  chooseFromList(meta: ChoiceMeta<any>): Promise<any> {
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

  it('should have a computer player take what it is learning', async (): Promise<void> => {
    const { game, enemy } = await setUp(),
      research = game.playerResearch.getByPlayer(enemy);

    research.research(CeremonialBurial);
    learnFree(game, research);
    expect(research.completed(CeremonialBurial)).to.equal(true);
    expect(game.extension(owedAdvances).length).to.equal(0);
  });

  it('should be whom they vote for, on the turn of an election', async (): Promise<void> => {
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
    expect(asked).to.have.length(0);

    game.wonders.register(new UnitedNations(city, game.rules));
    game.turn.set(TURNS_BETWEEN_ELECTIONS + 1);
    game.rules.process(TurnStart, player);
    expect(asked).to.have.length(0);

    game.turn.set(TURNS_BETWEEN_ELECTIONS * 2);
    game.rules.process(TurnStart, player);
    game.rules.process(TurnStart, enemy);
    expect(asked).to.have.length(1);
    expect(asked[0].choices).to.have.members([host, enemy, null]);
    expect(wins()).to.equal(null);

    asked[0].answer(host);
    await settle();
    expect(wins() === host).to.equal(true);

    // It holds for that election alone.
    game.turn.set(TURNS_BETWEEN_ELECTIONS * 3);
    expect(wins()).to.equal(null);
    game.rules.process(TurnStart, player);
    asked[1].answer(null);
    await settle();
    expect(wins()).to.equal(null);
    expect(game.extension(votes).length).to.equal(0);
  });
});
