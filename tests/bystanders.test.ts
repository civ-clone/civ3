import { cultureStores } from '@civ-clone/base-yield-culture/CultureStore';
import { Agreement, agreements } from '@civ-clone/core-agreement/Agreement';
import {
  CITY_CULTURE,
  contenders,
  elected,
  standingOn,
} from '../game-end/lib/victory';
import { Contact } from '../diplomacy/Interactions';
import Cost from '@civ-clone/core-science/Rules/Cost';
import CountsForConquest from '@civ-clone/base-game-end/Rules/CountsForConquest';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import MutualProtectionTerm from '@civ-clone/base-deal-term-mutual-protection/MutualProtectionTerm';
import { Pottery } from '../science/Advances';
import Player from '@civ-clone/core-player/Player';
import SettlersFirst from '@civ-clone/base-strategy-ai/Rules/SettlersFirst';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { GreatLibrary, UnitedNations } from '../wonder/Wonders';
import { comeToAid } from '../diplomacy/lib/protection';
import { atWar } from '../diplomacy/lib/standing';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { setUp } from './lib/game';

type Setting = Awaited<ReturnType<typeof setUp>>;

// As an add-on does for its city states.
const keepOut = ({ game }: Setting, bystander: Player): void =>
  game.rules.register(
    new CountsForConquest(
      `test:counts-for-conquest/${bystander.id()}`,
      new Criterion((player: Player): boolean => player === bystander),
      new Effect((): boolean => false)
    )
  );

describe('whoever an add-on keeps out of the contest for the world', function (): void {
  this.timeout(20000);

  it('should not win, though it has the culture for it', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity } = setting;

    addCity(player, 3, 3, 1);

    const city = addCity(enemy, 10, 10, 1);

    game.extension(cultureStores).forCity(city).add(CITY_CULTURE);

    const winner = (): Player | null => {
      game.rules.process(End, game.turn);

      return game.gameResult.get()?.winner() ?? null;
    };

    keepOut(setting, enemy);
    expect(winner() === null).to.equal(true);
    game.rules.unregister(
      ...game.rules
        .get(CountsForConquest)
        .filter((rule) => rule.id()?.startsWith('test:counts-for-conquest'))
    );
    expect(winner() === enemy).to.equal(true);
  });

  it('should neither stand for election, vote nor hold one', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity, addPlayer } = setting,
      third = addPlayer(),
      home = addCity(enemy, 10, 10, 20),
      hold = async (who: Player, turn: number): Promise<void> => {
        game.turn.set(turn);
        game.rules.process(TurnStart, who);
        await new Promise((resolve) => setImmediate(resolve));
      };

    addCity(player, 3, 3, 1);
    addCity(third, 3, 12, 1);
    game.wonders.register(new UnitedNations(home, game.rules));

    await hold(enemy, 1);
    expect(standingOn(2, game).includes(enemy)).to.equal(true);

    keepOut(setting, enemy);
    // The one that was called has nobody left to host it.
    expect(standingOn(2, game)).to.have.length(0);
    expect(elected(2, game)).to.equal(null);

    // Somebody else has the city now, and their vote and the other's are all there are.
    home.capture(player);
    expect(contenders(game).includes(enemy)).to.equal(false);
    expect(standingOn(2, game).includes(player)).to.equal(true);
    game.turn.set(2);
    home.capture(enemy);

    await hold(enemy, 40);
    expect(standingOn(41, game)).to.have.length(0);
  });

  it('should bring nobody into a war by a pact', async (): Promise<void> => {
    for (const kept of [null, 'attacker', 'victim']) {
      const setting = await setUp(),
        { game, player, enemy, addCity, addPlayer } = setting,
        friend = addPlayer();

      addCity(player, 3, 3);
      addCity(enemy, 10, 10);
      addCity(friend, 3, 12);

      if (kept !== null) {
        keepOut(setting, kept === 'attacker' ? player : enemy);
      }

      game
        .extension(agreements)
        .register(
          new Agreement(
            friend,
            enemy,
            [
              new MutualProtectionTerm(friend, enemy),
              new MutualProtectionTerm(enemy, friend),
            ],
            20,
            1
          )
        );
      comeToAid(game, player, enemy);
      expect(atWar(dependenciesOf(game), friend, player)).to.equal(
        kept === null
      );
    }
  });

  it('should not be told to build Settlers first', async (): Promise<void> => {
    const setting = await setUp(),
      { game, enemy, addCity } = setting,
      city = addCity(enemy, 10, 10, 4),
      first = (): boolean =>
        game.rules.process(SettlersFirst, city).some((says) => says);

    expect(first()).to.equal(true);
    keepOut(setting, enemy);
    expect(first()).to.equal(false);
  });

  it('should not count among those who know an advance, nor those who could', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addPlayer } = setting,
      third = addPlayer(),
      cost = (): number =>
        game.rules
          .process(Cost, Pottery, game.playerResearch.getByPlayer(player))
          .reduce((total: number, value: number): number => total + value, 0);

    game.interactions.register(new Contact(player, third, game.rules));
    game.playerResearch.getByPlayer(enemy).addAdvance(Pottery);

    const counted = cost();

    keepOut(setting, third);

    const without = cost();

    expect(without).to.be.lessThan(counted);
    game.playerResearch.getByPlayer(third).addAdvance(Pottery);
    expect(cost()).to.equal(without);
  });

  it('should not count towards what the Great Library shares', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity, addPlayer } = setting,
      [third, fourth] = [addPlayer(), addPlayer()],
      research = game.playerResearch.getByPlayer(player),
      learn = (who: Player): void =>
        game.playerResearch.getByPlayer(who).addAdvance(Pottery);

    game.wonders.register(
      new GreatLibrary(addCity(player, 3, 3), game.rules) as any
    );
    [third, fourth].forEach((other) =>
      game.interactions.register(new Contact(player, other, game.rules))
    );
    keepOut(setting, third);
    learn(third);
    learn(enemy);
    expect(research.completed(Pottery)).to.equal(false);
    learn(fourth);
    expect(research.completed(Pottery)).to.equal(true);
  });
});
