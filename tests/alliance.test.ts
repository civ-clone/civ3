import { atPeace, atWar } from '../diplomacy/lib/standing';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import AllianceAgainstTerm from '@civ-clone/base-deal-term-alliance-against/AllianceAgainstTerm';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import Client from '@civ-clone/core-client/Client';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import Term from '@civ-clone/core-deal/Term';
import { endAgreement } from '@civ-clone/core-agreement/agreeing';
import { Contact } from '../diplomacy/Interactions';
import Deal from '@civ-clone/core-deal/Deal';
import Player from '@civ-clone/core-player/Player';
import { areAlliedAgainst } from '@civ-clone/base-deal-term-alliance-against/allies';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { brokenAgreements } from '@civ-clone/core-agreement/BrokenAgreement';
import { carryOut } from '@civ-clone/core-deal/carryOut';
import { NO_TALKS_FOR } from '../diplomacy/lib/war';
import { desertedBy } from '../diplomacy/lib/desertedBy';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { register as registerAgreements } from '@civ-clone/core-agreement/registerRules';
import { register as registerAlliance } from '@civ-clone/base-deal-term-alliance-against/registerRules';
import { setUp } from './lib/game';

describe('a military alliance', function (): void {
  this.timeout(20000);

  // `player` and `enemy` are at war, and `friend`, at peace with everybody, is allied with `player` against `enemy`.
  const start = async (sign: boolean = true) => {
    const setting = await setUp(),
      { game, player, enemy, addPlayer } = setting,
      [friend, other] = [addPlayer(), addPlayer()],
      dependencies = dependenciesOf(game),
      ally = (one: Player, two: Player, against: Player): Promise<void> =>
        carryOut(
          new Deal(
            one,
            two,
            new AllianceAgainstTerm(one, two, against),
            new AllianceAgainstTerm(two, one, against)
          ),
          game.rules
        );

    registerAgreements(game);
    registerAlliance(game);
    [
      [friend, player],
      [friend, enemy],
      [other, player],
      [other, enemy],
      [other, friend],
    ].forEach(([one, two]) =>
      game.interactions.register(new Contact(one, two, game.rules))
    );

    if (sign) {
      await ally(player, friend, enemy);
    }

    return {
      ...setting,
      ally,
      causes: (holder: Player, toward: Player) =>
        Object.fromEntries(
          attitudeReasons(game, holder, toward).map(({ cause, value }) => [
            cause,
            value,
          ])
        ),
      dependencies,
      friend,
      other,
    };
  };

  it('says beforehand whom a peace would break it with', async (): Promise<void> => {
    const { ally, enemy, friend, game, other, player } = await start(),
      deserted = (one: Player): boolean[] =>
        [friend, other, player].map((whom) =>
          desertedBy(game, one, enemy).includes(whom)
        );

    await ally(player, other, enemy);
    expect(deserted(player)).eql([true, true, false]);
    expect(deserted(friend)).eql([false, false, true]);
    // Nor a peace with one it isn't against.
    expect(desertedBy(game, player, friend)).length(0);

    makePeace(dependenciesOf(game), player, enemy);
    expect(deserted(player)).eql([false, false, false]);
    expect(deserted(friend)).eql([false, false, false]);
  });

  it('is told of once, before the war it brings', async (): Promise<void> => {
    const { ally, enemy, friend, game, player } = await start(false),
      told: unknown[][] = [];

    game.engine.on('player:allied-against', (...args: unknown[]) =>
      told.push([...args, atWar(dependenciesOf(game), friend, enemy)])
    );

    await ally(player, friend, enemy);

    expect(told).eql([[player, friend, enemy, false]]);
    expect(atWar(dependenciesOf(game), friend, enemy)).true;

    // Nothing else that is agreed is an alliance.
    await carryOut(
      new Deal(player, friend, new RightOfPassageTerm(player, friend)),
      game.rules
    );
    expect(told).length(1);
  });

  it('should bring whoever signs it into the war, as a war of their own', async (): Promise<void> => {
    const { causes, dependencies, enemy, friend, game, other, player } =
      await start();

    expect(areAlliedAgainst(game, player, friend, enemy)).to.equal(true);
    expect(atWar(dependencies, friend, enemy)).to.equal(true);
    expect(atPeace(dependencies, friend, player)).to.equal(true);
    expect(atWar(dependencies, other, enemy)).to.equal(false);
    // Whoever they went to war with holds it against them, as for any war, and one looking on does.
    expect(causes(enemy, friend)).to.include.keys('broke-peace');
    expect(causes(other, friend)).to.include.keys('broke-peace-with-another');
    expect(causes(player, friend)).to.include({ alliance: -2 });
    expect(causes(player, friend)).to.not.have.any.keys(
      'trade',
      'broke-peace-with-another'
    );
  });

  it('should have neither held to have broken a peace by the other, where both go to war for it', async (): Promise<void> => {
    const { ally, causes, dependencies, enemy, friend, other } = await start(
      false
    );

    await ally(friend, other, enemy);

    [friend, other].forEach((one) =>
      expect(atWar(dependencies, one, enemy)).to.equal(true)
    );
    expect(causes(friend, other)).to.not.include.keys(
      'broke-peace-with-another'
    );
    expect(causes(other, friend)).to.not.include.keys(
      'broke-peace-with-another'
    );
  });

  it('should declare no war again on somebody it’s with already', async (): Promise<void> => {
    const { dependencies, ally, enemy, friend, game, player } = await start(
        false
      ),
      wars = (): number =>
        game.interactions
          .getByPlayers(friend, enemy)
          .filter(({ constructor }) => constructor.name === 'War').length;

    declareWar(dependencies, friend, enemy);
    expect(wars()).to.equal(1);
    await ally(player, friend, enemy);
    expect(wars()).to.equal(1);
  });

  it('should be broken by whoever makes peace first, whoever asked for it', async (): Promise<void> => {
    for (const byEnemy of [false, true]) {
      const { causes, dependencies, enemy, friend, game, other, player } =
        await start();

      makePeace(
        dependencies,
        ...((byEnemy ? [enemy, friend] : [friend, enemy]) as [Player, Player])
      );

      expect(areAlliedAgainst(game, player, friend, enemy)).to.equal(false);
      expect(causes(player, friend)).to.include({ 'broke-alliance': 12 });
      expect(causes(other, friend)).to.include({
        'broke-alliance-with-another': 2,
      });
      expect(causes(friend, player)).to.not.include.keys('broke-alliance');

      // Nobody is left to go back on by then.
      makePeace(dependencies, player, enemy);
      expect(causes(friend, player)).to.not.include.keys('broke-alliance');
      expect(game.extension(brokenAgreements).entries()).to.have.length(1);
    }
  });

  it('should have nothing to do with a peace with anybody else', async (): Promise<void> => {
    const { dependencies, enemy, friend, game, other, player } = await start();

    declareWar(dependencies, friend, other);
    makePeace(dependencies, friend, other);

    expect(areAlliedAgainst(game, player, friend, enemy)).to.equal(true);
  });

  it('should be broken by whoever stops paying for it', async (): Promise<void> => {
    const { causes, friend, game, other, player } = await start(),
      [alliance] = game.extension(agreements).entries();

    endAgreement(game, alliance, { brokenBy: player, reason: 'not-given' });
    expect(causes(friend, player)).to.include({ 'broke-alliance': 12 });
    expect(causes(other, player)).to.include({
      'broke-alliance-with-another': 2,
    });
  });

  it('should not have the enemy think less of whoever leaves the war', async (): Promise<void> => {
    const { causes, dependencies, enemy, friend } = await start();

    makePeace(dependencies, friend, enemy);
    expect(causes(enemy, friend)).to.not.include.keys(
      'broke-alliance-with-another'
    );
  });

  it('should have an ally hold nothing they went back on to join', async (): Promise<void> => {
    for (const [cause, term] of [
      [
        'broke-passage',
        (one: Player, two: Player) => new RightOfPassageTerm(one, two),
      ],
      [
        'broke-protection',
        (one: Player, two: Player) => new MutualProtectionTerm(one, two),
      ],
      [
        'broke-alliance',
        (one: Player, two: Player, against: Player) =>
          new AllianceAgainstTerm(one, two, against),
      ],
    ] as [string, (one: Player, two: Player, against: Player) => Term][]) {
      const { addPlayer, ally, causes, enemy, friend, game, other, player } =
          await start(false),
        third = addPlayer(),
        agreement = new Agreement(
          friend,
          enemy,
          [term(friend, enemy, third), term(enemy, friend, third)],
          20,
          1
        );

      game.extension(agreements).register(agreement);
      await ally(player, friend, enemy);
      endAgreement(game, agreement, { brokenBy: friend, reason: 'war' });

      expect(causes(enemy, friend)).to.include.keys(cause);
      expect(causes(other, friend)).to.include.keys(`${cause}-with-another`);
      expect(causes(player, friend)).to.not.include.keys(
        `${cause}-with-another`
      );
    }
  });

  it('should keep a computer player from the talks that would end it, but not a person', async (): Promise<void> => {
    const { enemy, friend, game, other, player } = await start(),
      mayTalk = (one: Player, two: Player): boolean =>
        game.rules
          .process(MayNegotiate, one, two)
          .every((answer: boolean) => answer);

    // Past the turns nobody talks for.
    Array.from({ length: NO_TALKS_FOR }, () => game.turn.increment());
    expect(mayTalk(friend, enemy)).to.equal(false);
    expect(mayTalk(enemy, friend)).to.equal(false);
    expect(mayTalk(friend, player)).to.equal(true);
    expect(mayTalk(other, enemy)).to.equal(true);

    game.clients.register(new Client(enemy));
    expect(mayTalk(friend, enemy)).to.equal(true);
  });
});
