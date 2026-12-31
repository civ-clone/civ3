import { attitudeLevel, attitudeReasons } from '../diplomacy/lib/attitude';
import { Setting, setUp } from './lib/game';
import { Contact } from '../diplomacy/Interactions';
import Decline from '@civ-clone/core-diplomacy/Proposal/Decline';
import Defeated from '@civ-clone/core-unit/Rules/Defeated';
import DemandTribute from '@civ-clone/library-diplomacy/Proposals/DemandTribute';
import { Despotism, Monarchy } from '../government/Governments';
import { Egyptian, Greek } from '../civilization/Civilizations';
import { Gold } from '@civ-clone/library-city/Yields';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';
import Resolved from '@civ-clone/core-diplomacy/Rules/Proposal/Resolved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { Warrior } from '../unit/Units';
import { atWar } from '../diplomacy/lib/standing';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { voteOf } from '../game-end/lib/victory';

describe('attitude', function (): void {
  this.timeout(20000);

  const meet = (
      { game }: Setting,
      player: Player,
      other: Player,
      peace = true
    ): void => {
      game.interactions.register(
        new Contact(player, other, game.rules, game.turn)
      );

      if (!peace) {
        declareWar(dependenciesOf(game), player, other);
      }
    },
    held = (
      { game }: Setting,
      holder: Player,
      toward: Player
    ): Record<string, number> =>
      Object.fromEntries(
        attitudeReasons(game, holder, toward).map(({ cause, value }) => [
          cause,
          value,
        ])
      );

  it('should go from gracious to furious', (): void => {
    expect([-20, -11, -10, -1, 0, 1, 10, 11].map(attitudeLevel)).to.eql([
      'gracious',
      'gracious',
      'polite',
      'polite',
      'cautious',
      'annoyed',
      'annoyed',
      'furious',
    ]);
  });

  it('should have civilizations meet in peace', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      other = addPlayer();

    meet(setting, player, other);

    expect(atWar(dependenciesOf(game), player, other)).to.equal(false);
  });

  it('should start from who the two are and how they are governed', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      other = addPlayer(),
      govern = (of: Player, Type: new () => any): void =>
        game.playerGovernments.getByPlayer(of).set(new Type());

    // Egypt's favourite is Despotism, and it isn't one to fight or to make peace.
    player.setCivilization(new Egyptian());
    other.setCivilization(new Greek());
    meet(setting, player, other);
    govern(player, Despotism);
    govern(other, Monarchy);

    const apart = held(setting, player, other);

    govern(other, Despotism);

    expect(apart).to.eql({ aggression: 1, 'culture-group': -1 });
    expect(held(setting, player, other)).to.eql({
      aggression: 1,
      'culture-group': -1,
      'same-government': -1,
      'favoured-government': -5,
    });
  });

  it('should remember who broke the peace, for good, and tell the others', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      [other, third] = [addPlayer(), addPlayer()],
      dependencies = dependenciesOf(game);

    meet(setting, player, other);
    meet(setting, player, third);
    declareWar(dependencies, player, other);

    expect(held(setting, other, player)['broke-peace']).to.equal(4);
    expect(held(setting, third, player)['broke-peace-with-another']).to.equal(
      1
    );
    // Nothing against whoever it was broken with.
    expect(held(setting, player, other)['broke-peace']).to.equal(undefined);

    makePeace(dependencies, player, other);
    declareWar(dependencies, player, other);
    game.rules.process(TurnStart, other);

    expect(held(setting, other, player)).to.include({
      'broke-peace': 12,
      'war-again': 4,
    });
  });

  it('should think the better of who fights an enemy, for a while', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, at, addPlayer } = setting,
      [friend, foe] = [addPlayer(), addPlayer()];

    meet(setting, player, foe, false);
    meet(setting, friend, foe, false);
    meet(setting, player, friend);

    const fought = (): number | undefined =>
      held(setting, player, friend)['fought-our-enemy'];

    expect(held(setting, player, friend)['enemy-in-common']).to.equal(-3);

    // Its last unit gone, the foe is beaten.
    [1, 2].forEach((): void => {
      game.rules.process(
        Defeated,
        new Warrior(null, foe, at(3, 3), game.rules),
        new Warrior(null, friend, at(4, 3), game.rules)
      );
    });

    expect(fought()).to.equal(-2);
    game.rules.process(TurnStart, player);
    expect(fought()).to.equal(-1);
    game.rules.process(TurnStart, player);
    expect(fought()).to.equal(undefined);
  });

  it('should hold a demand for tribute against whoever makes it', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      other = addPlayer();

    meet(setting, player, other);

    const negotiation = new Negotiation(player, other, game.rules),
      demand = new DemandTribute(new Gold(50), player, negotiation, game.rules);

    await Promise.all(
      game.rules.process(
        Resolved,
        new Decline(other, demand) as any,
        demand as any
      )
    );

    expect(held(setting, other, player)['demanded-tribute']).to.equal(2);
    expect(held(setting, player, other).tribute).to.equal(1);
  });

  it('should have whoever it thinks the best of voted for, and nobody it isn’t warm to', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      [voter, rival] = [addPlayer(), addPlayer()];

    // Two of the Mediterranean, as the voter is, and it and one of them live as it likes to.
    voter.setCivilization(new Egyptian());
    player.setCivilization(new Greek());
    rival.setCivilization(new Greek());
    [voter, player].forEach((of) =>
      game.playerGovernments.getByPlayer(of).set(new Despotism())
    );
    game.playerGovernments.getByPlayer(rival).set(new Monarchy());
    meet(setting, voter, player);
    meet(setting, voter, rival);

    expect(voteOf(voter, [rival, player], game) === player).to.equal(true);
    // One it's only cautious of.
    expect(voteOf(voter, [rival], game) === null).to.equal(true);

    game.playerGovernments.getByPlayer(voter).set(new Monarchy());
    declareWar(dependenciesOf(game), player, voter);

    expect(voteOf(voter, [player], game) === null).to.equal(true);
  });
});
