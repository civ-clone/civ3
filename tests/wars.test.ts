import {
  LONG_WAR,
  NO_TALKS_FOR,
  PEACE_HOLDS_FOR,
  peaceHolds,
  turnsAtWar,
} from '../diplomacy/lib/war';
import { Setting, setUp } from './lib/game';
import { Spearman, Swordman } from '../unit/Units';
import { atPeace, atWar } from '../diplomacy/lib/standing';
import {
  activeDeclarations,
  declareWar,
  makePeace,
} from '../diplomacy/lib/declareWar';
import AidGiven from '../diplomacy/Records/AidGiven';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import { Peace } from '../diplomacy/Declarations';
import TermAvailable from '@civ-clone/core-deal/Rules/TermAvailable';
import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import Client from '@civ-clone/core-client/Client';
import { Contact } from '../diplomacy/Interactions';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MayOpenTalks from '@civ-clone/base-diplomacy/Rules/MayOpenTalks';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Vendetta from '@civ-clone/library-diplomacy/Declarations/Vendetta';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import hasVendetta from '@civ-clone/library-diplomacy/lib/holds';
import { instance as turnInstance } from '@civ-clone/core-turn-based-game/Turn';
import { remember } from '../diplomacy/lib/attitude';
import { Grassland, Sea } from '../world/Terrains';
import wouldGoToWar from '../diplomacy/lib/wouldGoToWar';

describe('wars between computer players', function (): void {
  this.timeout(20000);

  // `player` and `enemy` each have a city, and `soldiers` in it. What they sign is dated by the engine's own turn, so
  //  the game's starts from there.
  const start = async (
    soldiers: [number, number] = [2, 2],
    isApart = false
  ) => {
    // (the two on a land each, for those who are `isApart`)
    const setting = await setUp((x) =>
        x >= 14 || (isApart && x === 6) ? Sea : Grassland
      ),
      { game, player, enemy, at, addCity } = setting,
      dependencies = dependenciesOf(game),
      later = (turns: number): void => {
        for (let i = 0; i < turns; i++) {
          game.turn.increment();
        }
      };

    (
      [
        [player, 3, soldiers[0]],
        [enemy, 9, soldiers[1]],
      ] as [Player, number, number][]
    ).forEach(([owner, x, count]) => {
      addCity(owner, x, 4, 2);
      new Spearman(null, owner, at(x, 4), game.rules);
      Array.from(
        { length: count },
        () => new Swordman(null, owner, at(x, 4), game.rules)
      );
    });
    later(turnInstance.value() - game.turn.value());

    return {
      ...setting,
      dependencies,
      later,
      mayTalk: (Type: any = MayNegotiate): boolean =>
        game.rules
          .process(Type, player, enemy)
          .every((answer: unknown) => answer === true),
      startTurn: (): void => {
        game.rules.process(TurnStart, player);
      },
      wants: (): boolean => wouldGoToWar(dependencies, player, enemy),
    };
  };

  it('should be too fresh to talk about for five turns', async (): Promise<void> => {
    const { game, enemy, later, mayTalk, player } = await start();

    // (computer players talk every fourth turn, whatever else is so)
    game.clients.register(new Client(player));
    later(NO_TALKS_FOR - 1);
    expect([mayTalk(), mayTalk(MayOpenTalks)]).to.eql([false, false]);
    later(1);
    expect([mayTalk(), mayTalk(MayOpenTalks)]).to.eql([true, true]);
    expect(atWar(dependenciesOf(game), player, enemy)).to.equal(true);
  });

  it('should end once they’ve gone on for long and neither is winning easily, whatever grudge is held', async (): Promise<void> => {
    const { game, dependencies, enemy, later, player, startTurn } =
      await start();

    game.interactions.register(
      new Vendetta(enemy, player, new Never(), game.rules)
    );
    later(LONG_WAR - 1);
    startTurn();
    expect(atPeace(dependencies, player, enemy)).to.equal(false);

    later(1);
    startTurn();
    expect(atPeace(dependencies, player, enemy)).to.equal(true);
    expect(hasVendetta(enemy, player, game.interactions)).to.equal(false);
  });

  it('should go on while one is far stronger, a person is in it or an alliance asks for it', async (): Promise<void> => {
    const strong = await start([8, 1]);

    strong.later(LONG_WAR);
    expect(strong.wants()).to.equal(true);
    strong.startTurn();
    expect(atWar(strong.dependencies, strong.player, strong.enemy)).to.equal(
      true
    );

    const person = await start();

    person.game.clients.register(new Client(person.enemy));
    person.later(LONG_WAR);
    person.startTurn();
    expect(atWar(person.dependencies, person.player, person.enemy)).to.equal(
      true
    );

    const allied = await start(),
      { addPlayer, game, enemy, player } = allied,
      friend = addPlayer();

    game
      .extension(agreements)
      .register(
        new Agreement(
          player,
          friend,
          [new AllianceAgainstTerm(player, friend, enemy)],
          40,
          game.turn.value()
        )
      );
    allied.later(LONG_WAR);
    allied.startTurn();
    expect(atWar(allied.dependencies, player, enemy)).to.equal(true);

    // Whichever of the two it asks.
    game.rules.process(TurnStart, enemy);
    expect(atWar(allied.dependencies, player, enemy)).to.equal(true);

    // Nor one a pact called somebody into.
    const pact = await start(),
      helped = pact.addPlayer();

    pact.game
      .extension(agreements)
      .register(
        new Agreement(
          pact.player,
          helped,
          [
            new MutualProtectionTerm(pact.player, helped),
            new MutualProtectionTerm(helped, pact.player),
          ],
          40,
          pact.game.turn.value()
        )
      );
    pact.game.interactions.register(
      new AidGiven(
        pact.player,
        helped,
        pact.enemy,
        pact.game.rules,
        pact.game.turn
      )
    );
    pact.later(LONG_WAR);
    pact.startTurn();
    expect(atWar(pact.dependencies, pact.player, pact.enemy)).to.equal(true);
  });

  it('should be started with somebody they’re strong enough to take on, the stronger the more they like them', async (): Promise<void> => {
    // Those in a peace nobody signed.
    const met = async (soldiers: [number, number]) => {
        const setting = await start(soldiers, true),
          stranger = setting.addPlayer();

        setting.addCity(stranger, 9, 12, 2);
        new Spearman(null, stranger, setting.at(9, 12), setting.game.rules);
        Array.from(
          { length: soldiers[1] },
          () =>
            new Swordman(null, stranger, setting.at(9, 12), setting.game.rules)
        );
        setting.game.interactions.register(
          new Contact(setting.player, stranger, setting.game.rules)
        );
        expect(
          atPeace(setting.dependencies, setting.player, stranger)
        ).to.equal(true);

        return {
          ...setting,
          feel: (value: number): void =>
            remember(setting.game, setting.player, stranger, 'test', value),
          stranger,
          wants: (): boolean =>
            wouldGoToWar(setting.dependencies, setting.player, stranger),
        };
      },
      even = await met([12, 12]);

    // As strong as each other: enough for somebody they're annoyed with, but not for one they like.
    even.feel(3);
    expect(even.wants()).to.equal(true);
    even.feel(-33);
    expect(even.wants()).to.equal(false);

    // Far stronger is enough for anybody.
    const strong = await met([12, 1]);

    strong.feel(-30);
    expect(strong.wants()).to.equal(true);

    // And a weaker one has to be furious.
    const weak = await met([12, 20]);

    weak.feel(3);
    expect(weak.wants()).to.equal(false);
    weak.feel(30);
    expect(weak.wants()).to.equal(true);
  });

  it('should not be started again for twenty turns after a peace is signed', async (): Promise<void> => {
    const { dependencies, enemy, game, later, player, wants } = await start([
      12, 1,
    ]);

    remember(game, player, enemy, 'test', 3);
    makePeace(dependencies, player, enemy);
    expect(wants()).to.equal(false);
    later(PEACE_HOLDS_FOR - 1);
    expect(wants()).to.equal(false);
    later(1);
    expect(wants()).to.equal(true);
    declareWar(dependencies, player, enemy);
    expect(wants()).to.equal(true);
  });

  it('should be dated from the last peace, or from its start for those who never had one', async (): Promise<void> => {
    const { addPlayer, dependencies, enemy, game, later, player } =
        await start(),
      since = (other: Player): number | null =>
        turnsAtWar(dependencies, player, other);

    later(7);
    expect(since(enemy)).to.equal(7);
    // Declared again in the middle of it.
    declareWar(dependencies, player, enemy);
    expect(since(enemy)).to.equal(7);

    // By an attack, which declares nothing.
    makePeace(dependencies, player, enemy);
    expect(since(enemy)).to.equal(null);
    turnInstance.increment();
    activeDeclarations(dependencies, Peace, player, enemy).forEach((peace) =>
      peace.expire(player)
    );
    expect(since(enemy)).to.equal(6);

    // Those who met at war, by a pact: what ends that is a peace signed.
    const stranger = addPlayer();

    declareWar(dependencies, player, stranger);
    game.interactions.register(new Contact(player, stranger, game.rules));
    expect(since(stranger)).to.equal(6);
    expect(peaceHolds(dependencies, player, stranger)).to.equal(false);
    makePeace(dependencies, player, stranger);
    expect(peaceHolds(dependencies, player, stranger)).to.equal(true);
  });

  it('should not be joined by an alliance against somebody they signed a peace with lately', async (): Promise<void> => {
    const { addPlayer, dependencies, enemy, game, later, player } =
        await start(),
      friend = addPlayer(),
      mayJoin = (): boolean =>
        game.rules
          .process(
            TermAvailable,
            new AllianceAgainstTerm(player, friend, enemy),
            undefined as any,
            undefined as any
          )
          .every((answer: unknown) => answer === true);

    expect(mayJoin()).to.equal(true);
    makePeace(dependencies, player, enemy);
    expect(mayJoin()).to.equal(false);

    const person = new Client(player);

    game.clients.register(person);
    expect(mayJoin()).to.equal(true);
    game.clients.unregister(person);
    later(PEACE_HOLDS_FOR);
    expect(mayJoin()).to.equal(true);
  });
});
