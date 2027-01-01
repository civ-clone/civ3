import {
  attitudeLevel,
  attitudeOf,
  attitudeReasons,
  rememberStrike,
} from '../diplomacy/lib/attitude';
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
import Unit from '@civ-clone/core-unit/Unit';
import { Warrior } from '../unit/Units';
import Accept from '@civ-clone/core-diplomacy/Proposal/Accept';
import AttitudeEntry from '../diplomacy/Records/AttitudeEntry';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Client from '@civ-clone/core-client/Client';
import { CaptureCity, SneakCaptureCity } from '../unit/Actions';
import { Frigate, Marine, Privateer } from '../unit/Units';
import Gift from '@civ-clone/library-diplomacy/Proposals/Gift';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import readers from '../diplomacy/lib/readers';
import stance from '../diplomacy/lib/stance';
import wouldGoToWar from '../diplomacy/lib/wouldGoToWar';
import { atWar, haveMet } from '../diplomacy/lib/standing';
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
        new Warrior(null, friend, at(4, 3), game.rules),
        undefined as any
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

  it('should have what it feels decide its demands and its wars', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy } = setting,
      asked: [Player, Player][] = [],
      dependencies = {
        ...dependenciesOf(game),
        attitude: (holder: Player, toward: Player): number => {
          asked.push([holder, toward]);

          return 11;
        },
      },
      askedOf = (run: () => unknown): boolean => {
        asked.length = 0;
        run();

        return (
          asked.length > 0 &&
          asked.every(
            ([holder, toward]) => holder === player && toward === enemy
          )
        );
      };

    expect(readers(dependencies, enemy).mood(player)).to.equal(2);
    expect(askedOf(() => stance(dependencies, player, enemy))).to.equal(true);
    expect(askedOf(() => wouldGoToWar(dependencies, player, enemy))).to.equal(
      true
    );
  });

  it('should vote for nobody it is at war with, nor for a person', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addPlayer } = setting,
      voter = addPlayer();

    [voter, player].forEach((of) => {
      of.setCivilization(new Egyptian());
      game.playerGovernments.getByPlayer(of).set(new Despotism());
    });
    meet(setting, voter, player);
    expect(voteOf(voter, [player], game) === player).to.equal(true);

    game.clients.register(new Client(voter));
    expect(voteOf(voter, [player], game) === null).to.equal(true);
    game.clients.unregister(game.clients.getByPlayer(voter));

    declareWar(dependenciesOf(game), voter, player);
    expect(attitudeOf(game, voter, player)).to.be.below(0);
    expect(voteOf(voter, [player], game) === null).to.equal(true);
  });

  it('should remember a razed city, a nuclear strike and a gift', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity, addPlayer } = setting,
      [friend, bystander] = [addPlayer(), addPlayer()],
      barbarian = addPlayer();

    barbarian.setCivilization(new Barbarian());
    meet(setting, player, friend);
    meet(setting, player, bystander);
    meet(setting, friend, enemy, false);
    addCity(enemy, 12, 5).destroy(player);

    expect(held(setting, enemy, player)['razed-our-city']).to.equal(12);
    expect(held(setting, bystander, player)['razed-a-city']).to.equal(1);
    expect(held(setting, friend, player)).to.include({
      'razed-a-city': 1,
      'fought-our-enemy': -7,
    });

    rememberStrike(game, player, [barbarian]);
    expect(
      held(setting, bystander, player)['nuclear-strike-on-another']
    ).to.equal(undefined);
    rememberStrike(game, player, [enemy, barbarian]);
    expect(held(setting, enemy, player)['nuclear-strike']).to.equal(32);
    expect(
      held(setting, bystander, player)['nuclear-strike-on-another']
    ).to.equal(16);

    const negotiation = new Negotiation(player, friend, game.rules),
      gift = new Gift(new Gold(55), player, negotiation, game.rules);

    await Promise.all(
      game.rules.process(Resolved, new Accept(friend, gift) as any, gift as any)
    );
    expect(held(setting, friend, player).gifts).to.equal(-5);
  });

  it('should be made by ships, by whoever enters their land, and by no unit without a flag', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      [sailor, settled, hidden] = [addPlayer(), addPlayer(), addPlayer()],
      met = (other: Player): boolean =>
        haveMet(dependenciesOf(game), player, other),
      ship = (
        of: Player,
        x: number,
        y: number,
        Type: typeof Frigate | typeof Privateer = Frigate
      ): Unit => new Type(null, of, at(x, y), game.rules, game.transports);

    ship(player, 15, 7);
    ship(hidden, 15, 6, Privateer);
    expect(met(hidden)).to.equal(false);
    ship(sailor, 15, 8);
    expect(met(sailor)).to.equal(true);
    expect(atWar(dependenciesOf(game), player, sailor)).to.equal(false);

    const land = holderOf(addCity(settled, 3, 9).tile());

    expect(land === settled).to.equal(true);
    expect(met(settled)).to.equal(false);
    new Warrior(null, player, at(4, 9), game.rules);
    expect(met(settled)).to.equal(true);
  });

  it('should be broken by taking a city from a ship too', async (): Promise<void> => {
    const { game, player, at, addCity, addPlayer } = await setUp(),
      other = addPlayer(),
      ship = new Frigate(null, player, at(14, 5), game.rules, game.transports),
      marine = new Marine(null, player, at(14, 5), game.rules);

    addCity(other, 13, 5);
    game.interactions.register(new Contact(player, other, game.rules));
    ship.stow(marine);

    expect(
      marine
        .actions(at(13, 5))
        .filter((action) => action instanceof CaptureCity)
        .map((action) => action instanceof SneakCaptureCity)
    ).to.eql([true]);
  });

  it('should be saved', async (): Promise<void> => {
    const { game } = await setUp();

    expect(game.classes.get('AttitudeEntry') === AttitudeEntry).to.equal(true);
  });
});
