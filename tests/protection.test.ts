import { Attack, Move } from '../unit/Actions';
import { Setting, setUp } from './lib/game';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import {
  Archer,
  Artillery,
  Horseman,
  Privateer,
  Spearman,
  Workers,
} from '../unit/Units';
import { atPeace, atWar, haveMet } from '../diplomacy/lib/standing';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import { Revolt } from '@civ-clone/base-territory/Revolt';
import Bombard from '../bombard/Bombard';
import { Contact } from '../diplomacy/Interactions';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import { Nuclear } from '../unit/Units';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import { Road } from '../world/TileImprovements';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { breakOff, endAgreement } from '@civ-clone/core-agreement/agreeing';
import AidGiven from '../diplomacy/Records/AidGiven';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Bombarded from '../bombard/Rules/Bombarded';
import Client from '@civ-clone/core-client/Client';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import PlayerDefeated from '@civ-clone/core-player/Rules/Defeated';
import RightOfPassageTerm from '@civ-clone/base-deal-term-right-of-passage/RightOfPassageTerm';
import { comeToAid } from '../diplomacy/lib/protection';
import { NO_TALKS_FOR } from '../diplomacy/lib/war';
import { desertedBy } from '../diplomacy/lib/desertedBy';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { protects } from '@civ-clone/base-deal-term-mutual-protection/protectors';

describe('a mutual protection pact', function (): void {
  this.timeout(20000);

  // `player` and `enemy` are at war. `enemy` has a city, and a friend who has a pact with them.
  const start = async (met: boolean = true, citizens: number = 3) => {
      const setting = await setUp(),
        { game, player, enemy, addCity, addPlayer, at } = setting,
        friend = addPlayer(),
        told: Player[][] = [];

      game.engine.on('player:came-to-aid', (...players: Player[]) => {
        told.push(players);
      });
      addCity(enemy, 12, 5, citizens);
      game.interactions.register(new Contact(friend, enemy, game.rules));

      if (met) {
        game.interactions.register(new Contact(friend, player, game.rules));
      }

      sign(setting, friend, enemy);

      const [home, beside, away] = [at(13, 6), at(12, 6), at(3, 14)];

      expect([home, beside, away].map((tile) => holderOf(tile) === enemy)).eql([
        true,
        true,
        false,
      ]);

      return { ...setting, friend, told, home, beside, away };
    },
    sign = ({ game }: Setting, one: Player, other: Player): Agreement => {
      const agreement = new Agreement(
        one,
        other,
        [
          new MutualProtectionTerm(one, other),
          new MutualProtectionTerm(other, one),
        ],
        20,
        1
      );

      game.extension(agreements).register(agreement);

      return agreement;
    },
    fights = ({ game }: Setting, one: Player, other: Player): boolean =>
      atWar(dependenciesOf(game), one, other),
    give = (unit: Unit, to: Tile, Type: any): void => {
      const action = unit.actions(to).find((one) => one instanceof Type);

      expect(action instanceof Type, `${Type.name} offered`).to.equal(true);
      unit.action(action!);
    },
    causes = ({ game }: Setting, holder: Player, toward: Player) =>
      Object.fromEntries(
        attitudeReasons(game, holder, toward).map(({ cause, value }) => [
          cause,
          value,
        ])
      );

  it('should bring its holder into a war their partner is attacked at home in, whoever wins', async (): Promise<void> => {
    for (const roll of [0, 0.999]) {
      const setting = await start(),
        { game, player, enemy, friend, told, home, beside } = setting,
        ours = new Archer(null, player, beside, game.rules);

      new Spearman(null, enemy, home, game.rules);
      // The war alone is nothing to them.
      expect(fights(setting, friend, player)).to.equal(false);
      setting.roll(roll);
      give(ours, home, Attack);

      expect(fights(setting, friend, player)).to.equal(true);
      expect(atPeace(dependenciesOf(game), friend, player)).to.equal(false);
      expect(told).to.eql([[friend, enemy, player]]);
      // Nobody has gone back on their word.
      expect(causes(setting, player, friend)).to.not.include.keys(
        'broke-peace'
      );
      expect(causes(setting, enemy, friend)).to.not.include.keys(
        'broke-peace-with-another'
      );
    }
  });

  it('should do so for those captured without a battle', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, home, beside } = setting,
      ours = new Archer(null, player, beside, game.rules);

    new Workers(null, enemy, home, game.rules);
    give(ours, home, Attack);

    expect(ours.tile() === home).to.equal(true);
    expect(fights(setting, friend, player)).to.equal(true);
  });

  it('should do so where somebody gets away from the battle', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, home, beside, rollEach } = setting,
      ours = new Horseman(null, player, beside, game.rules);

    new Spearman(null, enemy, home, game.rules);

    let retreated = false;

    game.engine.on('unit:retreated', () => {
      retreated = true;
    });
    // Down to its last hit point, it gets away.
    rollEach(0.99, 0.99, 0);
    give(ours, home, Attack);

    expect(retreated).to.equal(true);
    expect(fights(setting, friend, player)).to.equal(true);
  });

  it('should have nothing to do with a battle away from home, or one its partner began', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, at, away, home, beside, roll } = setting;

    new Spearman(null, enemy, away, game.rules);
    roll(0);
    give(new Archer(null, player, at(4, 14), game.rules), away, Attack);
    new Spearman(null, player, beside, game.rules);
    give(new Archer(null, enemy, home, game.rules), beside, Attack);

    expect(fights(setting, friend, player)).to.equal(false);
  });

  it('should count bombardment, of what they have built too, and a city walked into', async (): Promise<void> => {
    const bombarded = await start(),
      gun = new Artillery(
        null,
        bombarded.player,
        bombarded.beside,
        bombarded.game.rules
      );

    new Spearman(null, bombarded.enemy, bombarded.home, bombarded.game.rules);
    give(gun, bombarded.home, Bombard);
    expect(fights(bombarded, bombarded.friend, bombarded.player)).to.equal(
      true
    );

    // Nobody there, but a road of theirs.
    const built = await start();

    new Road(built.home, built.game.rules);
    give(
      new Artillery(null, built.player, built.beside, built.game.rules),
      built.home,
      Bombard
    );
    expect(fights(built, built.friend, built.player)).to.equal(true);

    // It falls to them, or is destroyed.
    for (const citizens of [3, 1]) {
      const walked = await start(true, citizens),
        gate = walked.at(12, 5);

      give(
        new Archer(null, walked.player, walked.at(13, 5), walked.game.rules),
        gate,
        Move
      );
      expect(walked.game.cities.getByTile(gate)?.player() ?? null).to.equal(
        citizens === 1 ? null : walked.player
      );
      expect(fights(walked, walked.friend, walked.player)).to.equal(true);
    }
  });

  it('should not count an attack by nobody knows whom, nor a city that goes over by itself', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, at, home, beside } = setting,
      theirs = new Spearman(null, enemy, home, game.rules),
      fight = (unit: Unit): void => {
        game.rules.process(
          BattleFought,
          unit,
          theirs,
          { to: () => home, unit: () => unit } as unknown as Attack,
          1,
          1
        );
      };

    fight(new Privateer(null, player, beside, game.rules));
    game.cities.getByTile(at(12, 5))!.capture(player, new Revolt());
    expect(fights(setting, friend, player)).to.equal(false);

    // The same battle, by one that says whose it is, on what is still their land.
    const other = await start();

    other.game.rules.process(
      BattleFought,
      new Archer(null, other.player, other.beside, other.game.rules),
      new Spearman(null, other.enemy, other.home, other.game.rules),
      {
        to: () => other.home,
        unit: () => other.game.units.getByTile(other.beside)[0],
      } as unknown as Attack,
      1,
      1
    );
    expect(fights(other, other.friend, other.player)).to.equal(true);
  });

  it('should count a nuclear weapon that goes off over their land', async (): Promise<void> => {
    const setting = await start(),
      { game, player, friend, enemy, home, away } = setting;

    new Spearman(null, enemy, away, game.rules);
    game.rules.process(
      Detonated,
      new Nuclear(null, player, away, game.rules),
      away,
      undefined as any
    );
    expect(fights(setting, friend, player)).to.equal(false);

    new Spearman(null, enemy, home, game.rules);
    game.rules.process(
      Detonated,
      new Nuclear(null, player, home, game.rules),
      home,
      undefined as any
    );
    expect(fights(setting, friend, player)).to.equal(true);
  });

  it('should have those who never met meet at war', async (): Promise<void> => {
    const setting = await start(false),
      { game, player, enemy, friend, home, beside, roll } = setting,
      dependencies = dependenciesOf(game);

    new Spearman(null, enemy, home, game.rules);
    roll(0);
    expect(haveMet(dependencies, friend, player)).to.equal(false);
    give(new Archer(null, player, beside, game.rules), home, Attack);

    expect(haveMet(dependencies, friend, player)).to.equal(true);
    expect(fights(setting, friend, player)).to.equal(true);
    expect(atPeace(dependencies, friend, player)).to.equal(false);
  });

  it('should bring in nobody by their coming to somebody’s aid', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, addPlayer, home, beside, roll } = setting,
      third = addPlayer();

    // What the friend had with the attacker ends, and nobody broke it.
    const [theirs] = game.extension(agreements).getByPlayers(friend, enemy);

    // Of the attacker's own, and of the friend's: neither has been attacked. And one who has a pact with both sides.
    sign(setting, third, player);
    sign(setting, third, friend);
    sign(setting, friend, player);
    new Spearman(null, enemy, home, game.rules);
    roll(0);
    give(new Archer(null, player, beside, game.rules), home, Attack);

    expect(fights(setting, friend, player)).to.equal(true);
    expect(
      [player, enemy, friend].map((other) => fights(setting, third, other))
    ).to.eql([false, false, false]);
    expect(
      game.extension(agreements).getByPlayers(friend, player)
    ).to.have.length(0);
    expect(game.extension(agreements).includes(theirs)).to.equal(true);
    expect(causes(setting, player, friend)).to.not.include.keys(
      'broke-protection'
    );
  });

  it('should be thought well of, and going back on it very ill', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend } = setting;

    expect(causes(setting, enemy, friend)).to.include({
      'mutual-protection': -10,
    });
    expect(causes(setting, enemy, friend)).to.not.include.keys('trade');

    breakOff(game, game.extension(agreements).entries()[0], friend);

    expect(causes(setting, enemy, friend)).to.include({
      'broke-protection': 12,
    });
    expect(causes(setting, player, friend)).to.include({
      'broke-protection-with-another': 2,
    });
    expect(causes(setting, friend, enemy)).to.not.include.keys(
      'broke-protection'
    );
  });

  it('should be gone back on by whoever leaves a war they were called into first', async (): Promise<void> => {
    const attack = (setting: Awaited<ReturnType<typeof start>>): void => {
      const { game, player, enemy, home, beside, roll } = setting;

      new Spearman(null, enemy, home, game.rules);
      roll(0);
      give(new Archer(null, player, beside, game.rules), home, Attack);
    };

    // Called in, and at war already as they were.
    for (const already of [false, true]) {
      const setting = await start(),
        { game, player, enemy, friend } = setting,
        dependencies = dependenciesOf(game);

      if (already) {
        declareWar(dependencies, friend, player);
      }

      attack(setting);
      expect(desertedBy(game, friend, player).includes(enemy)).equal(true);
      expect(desertedBy(game, enemy, player)).length(0);
      makePeace(dependencies, friend, player);
      expect(desertedBy(game, friend, player)).length(0);

      expect(atPeace(dependencies, friend, player)).to.equal(true);
      expect(protects(game, friend, enemy)).to.equal(false);
      expect(causes(setting, enemy, friend)).to.include({
        'broke-protection': 12,
      });
    }

    // The one who was attacked may make peace, and then so may they.
    const other = await start(),
      { game, player, enemy, friend } = other,
      dependencies = dependenciesOf(game);

    attack(other);
    makePeace(dependencies, enemy, player);
    makePeace(dependencies, friend, player);
    expect(protects(game, friend, enemy)).to.equal(true);

    // As may one who was never called on.
    const calm = await start(),
      calmly = dependenciesOf(calm.game);

    declareWar(calmly, calm.friend, calm.player);
    makePeace(calmly, calm.friend, calm.player);
    expect(protects(calm.game, calm.friend, calm.enemy)).to.equal(true);
  });

  const attackAtHome = (setting: Awaited<ReturnType<typeof start>>): void => {
      const { game, player, enemy, home, beside, roll } = setting;

      new Spearman(null, enemy, home, game.rules);
      roll(0);
      give(new Archer(null, player, beside, game.rules), home, Attack);
    },
    aids = ({ game }: Setting): AidGiven[] =>
      game.interactions
        .entries()
        .filter((entry): entry is AidGiven => entry instanceof AidGiven);

  it('should bind only whoever was called on, whatever comes to them in that war after', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend } = setting,
      dependencies = dependenciesOf(game);

    attackAtHome(setting);
    comeToAid(game, player, enemy);
    comeToAid(game, player, friend);
    expect(aids(setting).map((aid) => aid.players())).to.eql([[friend, enemy]]);

    makePeace(dependencies, player, enemy);
    expect(protects(game, friend, enemy)).to.equal(true);
    makePeace(dependencies, player, friend);
    expect(protects(game, friend, enemy)).to.equal(true);
  });

  it('should bind neither of two hit at once', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, addCity, at } = setting,
      [ours, theirs] = [at(12, 6), at(12, 7)];

    addCity(friend, 12, 8);
    // Or it's defeated with its last missile, and nothing is asked of anybody.
    addCity(player, 3, 14);
    expect([ours, theirs].map((tile) => holderOf(tile))).to.eql([
      enemy,
      friend,
    ]);
    new Spearman(null, enemy, ours, game.rules);
    new Spearman(null, friend, theirs, game.rules);
    game.rules.process(
      Detonated,
      new Nuclear(null, player, ours, game.rules),
      ours,
      undefined as any
    );
    [enemy, friend].forEach((one) =>
      expect(fights(setting, one, player)).to.equal(true)
    );
    expect(aids(setting)).to.have.length(0);
  });

  it('should ask nothing for a pact that is over, or a war that is', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend } = setting,
      dependencies = dependenciesOf(game),
      [pact] = game.extension(agreements).entries();

    attackAtHome(setting);
    endAgreement(game, pact, { brokenBy: null, reason: 'done' });
    expect(aids(setting)).to.have.length(0);
    sign(setting, friend, enemy);
    makePeace(dependencies, friend, player);
    expect(protects(game, friend, enemy)).to.equal(true);

    // Something else between them ending is nothing to it, nor somebody else’s defeat.
    const other = await start();

    attackAtHome(other);

    const passage = new Agreement(
      other.friend,
      other.enemy,
      [new RightOfPassageTerm(other.friend, other.enemy)],
      20,
      1
    );

    other.game.extension(agreements).register(passage);
    endAgreement(other.game, passage, { brokenBy: null, reason: 'done' });
    other.game.rules.process(PlayerDefeated, other.addPlayer(), null);
    expect(aids(other)).to.have.length(1);
    other.game.rules.process(PlayerDefeated, other.player, null);
    expect(aids(other)).to.have.length(0);
  });

  it('should be gone back on by a peace the enemy asked for, and with that enemy alone', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend, addPlayer } = setting,
      dependencies = dependenciesOf(game),
      third = addPlayer(),
      others = sign(setting, friend, third);

    attackAtHome(setting);
    declareWar(dependencies, friend, third);
    makePeace(dependencies, third, friend);
    expect(protects(game, friend, enemy)).to.equal(true);

    makePeace(dependencies, player, friend);
    expect(protects(game, friend, enemy)).to.equal(false);
    // The pact they have with somebody else is as it was.
    expect(game.extension(agreements).includes(others)).to.equal(true);
  });

  it('should keep a computer player from the talks that would end it, but not a person', async (): Promise<void> => {
    const setting = await start(),
      { game, player, enemy, friend } = setting,
      mayTalk = (one: Player, other: Player): boolean =>
        game.rules
          .process(MayNegotiate, one, other)
          .every((answer: boolean) => answer);

    expect([mayTalk(friend, player), mayTalk(player, friend)]).to.eql([
      true,
      true,
    ]);
    attackAtHome(setting);
    // Past the turns nobody talks for.
    Array.from({ length: NO_TALKS_FOR }, () => game.turn.increment());
    expect([mayTalk(friend, player), mayTalk(player, friend)]).to.eql([
      false,
      false,
    ]);
    expect(mayTalk(enemy, player)).to.equal(true);

    game.clients.register(new Client(player));
    expect(mayTalk(friend, player)).to.equal(true);
  });

  it('should have nothing to do with barbarians', async (): Promise<void> => {
    const setting = await start(),
      { game, player, friend, told } = setting;

    player.setCivilization(new Barbarian());
    attackAtHome(setting);
    expect(told).to.have.length(0);
    expect(aids(setting)).to.have.length(0);
    expect(fights(setting, friend, player)).to.equal(false);
  });

  it('should not count shelling somebody hidden on their land', async (): Promise<void> => {
    const setting = await start(),
      { game, player, friend, addPlayer, home, beside } = setting;

    new Privateer(null, addPlayer(), home, game.rules);
    game.rules.process(
      Bombarded,
      new Artillery(null, player, beside, game.rules),
      home,
      undefined as any
    );
    expect(fights(setting, friend, player)).to.equal(false);
  });

  it('should not be held to be gone back on where a payment for it was missed', async (): Promise<void> => {
    const setting = await start(),
      { game, enemy, friend } = setting;

    endAgreement(game, game.extension(agreements).entries()[0], {
      brokenBy: friend,
      reason: 'not-given',
    });
    expect(causes(setting, enemy, friend)).to.not.include.keys(
      'broke-protection'
    );
  });

  it('should be known to a saved game', async (): Promise<void> => {
    expect((await setUp()).game.classes.get('AidGiven')).to.equal(AidGiven);
  });
});
