import {
  Communism,
  Democracy,
  Monarchy,
  Republic,
} from '../government/Governments';
import { Courthouse, Palace } from '../city-improvement/CityImprovements';
import { Mathematics, Writing } from '../science/Advances';
import { Setting, setUp } from './lib/game';
import { chanceOfSuccess, citiesFor, sendAgent } from '../espionage/lib/orders';
import City from '@civ-clone/core-city/City';
import { Gold, Production } from '../city/Yields';
import Government from '@civ-clone/core-government/Government';
import { IntelligenceAgency } from '../wonder/SmallWonders';
import { MissionName, missionEntry } from '../espionage/lib/missions';
import PlantedSpy from '../espionage/Records/PlantedSpy';
import Player from '@civ-clone/core-player/Player';
import SendAgent from '../espionage/PlayerActions/SendAgent';
import SpiesWatchedFor from '../espionage/Records/SpiesWatchedFor';
import { Spearman, Swordman } from '../unit/Units';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { atWar } from '../diplomacy/lib/standing';
import { attitudeReasons } from '../diplomacy/lib/attitude';
import { canSee } from '../bombard/lib/sight';
import { declareWar, makePeace } from '../diplomacy/lib/declareWar';
import { dependenciesOf } from '../diplomacy/registerRules';
import { PropagandaUnhappiness } from '../city-orders/Yields';
import { cityStrains } from '../city-orders/CityStrain';
import { expect } from 'chai';
import { hasOwnEmbassy } from '@civ-clone/base-diplomacy/lib/embassy';
import { foreigners } from '../culture/Foreigners';
import { missionPrice } from '../espionage/lib/price';
import { isEnough, persuasion, wonOver } from '../espionage/lib/propaganda';
import { spyOf, watchFor } from '../espionage/lib/agents';

type Spying = Setting & {
  home: City;
  capital: City;
  gold: () => number;
  send: (
    name: MissionName,
    city?: City,
    caution?: 'immediately' | 'carefully' | 'safely'
  ) => ReturnType<typeof sendAgent>;
  open: (name: MissionName) => City[];
  govern: (player: Player, government: typeof Government) => void;
  /** An embassy, and a spy if asked for. */
  settle: (withSpy?: boolean) => void;
};

/** Two civilizations at peace, ten tiles between their capitals, and gold to spare. */
const spying = async (): Promise<Spying> => {
  const setting = await setUp(),
    { game, player, enemy, addCity } = setting,
    home = addCity(player, 1, 5),
    capital = addCity(enemy, 11, 5, 4),
    treasury = game.playerTreasuries.getByPlayerAndType(player, Gold);

  game.cityImprovements.register(
    new Palace(home, game.rules),
    new Palace(capital, game.rules)
  );
  makePeace(dependenciesOf(game), player, enemy);
  treasury.set(10000);
  game.playerResearch.getByPlayer(player).addAdvance(Writing);

  const send: Spying['send'] = (
    name,
    city = capital,
    caution = 'immediately'
  ) => sendAgent(player, name, city, caution, game);

  return {
    ...setting,
    home,
    capital,
    gold: () => treasury.value(),
    send,
    open: (name) => citiesFor(missionEntry(name)!, player, enemy, game),
    govern: (who, government) =>
      game.playerGovernments
        .getByPlayer(who)
        .set(new (government as any)(game.rules)),
    settle: (withSpy = false) => {
      send('embassy');

      if (withSpy) {
        game.interactions.register(
          new PlantedSpy(player, enemy, game.rules, game.turn)
        );
      }
    },
  };
};

describe('espionage', function (): void {
  this.timeout(20000);

  it('should open an embassy for gold, at peace, once there is Writing', async (): Promise<void> => {
    const { game, player, enemy, capital, gold, send, open } = await spying(),
      has = (): boolean =>
        hasOwnEmbassy(
          { interactionRegistry: game.interactions },
          player,
          enemy
        );

    expect(open('embassy')).to.deep.equal([capital]);
    expect(open('investigate')).to.deep.equal([]);
    expect(open('steal-technology')).to.deep.equal([]);

    const outcome = send('embassy')!;

    // Ten tiles to a town, 20 for itself and one for each citizen.
    expect(outcome.gold).to.equal(10 + 20 + 4);
    expect(gold()).to.equal(10000 - 34);
    expect(outcome.succeeded).to.equal(true);
    expect(has()).to.equal(true);
    // Nobody had been there, and now it can be sent to.
    expect(open('investigate')).to.deep.equal([capital]);
    // One is enough.
    expect(send('embassy')).to.equal(null);
  });

  it('should open none in a war, nor without Writing', async (): Promise<void> => {
    const { game, player, enemy, open } = await spying();

    declareWar(dependenciesOf(game), player, enemy);
    expect(open('embassy')).to.deep.equal([]);
    // They haven't learnt it.
    makePeace(dependenciesOf(game), player, enemy);
    expect(
      citiesFor(missionEntry('embassy')!, enemy, player, game)
    ).to.deep.equal([]);
  });

  it('should refuse what makes no sense, and take nothing for it', async (): Promise<void> => {
    const { player, capital, game, gold, send, settle } = await spying();

    settle(true);

    const before = gold();

    [undefined, null, 'recklessly', '__proto__', 'constructor'].forEach(
      (caution) => {
        expect(
          sendAgent(player, 'steal-map', capital, caution as any, game)
        ).to.equal(null);
        expect(
          sendAgent(player, 'investigate', capital, caution as any, game)
        ).to.equal(null);
      }
    );
    [undefined, null, {}, 'City-1'].forEach((city) =>
      expect(
        sendAgent(player, 'investigate', city as any, 'immediately', game)
      ).to.equal(null)
    );
    expect(send('assassinate' as any)).to.equal(null);
    expect(gold()).to.equal(before);
  });

  it('should send nobody for, or against, a player who is out of the game', async (): Promise<void> => {
    const { game, player, enemy, home, open, settle } = await spying(),
      theirs = (): City[] =>
        citiesFor(missionEntry('investigate')!, enemy, player, game);

    settle(true);
    game.interactions.register(
      new PlantedSpy(enemy, player, game.rules, game.turn)
    );
    game.playerWorlds.getByPlayer(enemy).register(home.tile());
    expect(theirs()).to.deep.equal([home]);

    game.players.unregister(enemy);
    expect(theirs()).to.deep.equal([]);
    expect(open('investigate')).to.deep.equal([]);
  });

  it('should send nobody without the gold, nor to somebody at war without a spy there', async (): Promise<void> => {
    const { game, player, enemy, capital, send, open, settle } = await spying();

    settle();
    game.playerTreasuries.getByPlayerAndType(player, Gold).set(49);
    // Ten tiles, and ten for each of four citizens.
    expect(send('investigate')).to.equal(null);
    game.playerTreasuries.getByPlayerAndType(player, Gold).set(50);
    expect(send('investigate')!.succeeded).to.equal(true);

    declareWar(dependenciesOf(game), player, enemy);
    expect(open('investigate')).to.deep.equal([]);

    game.interactions.register(
      new PlantedSpy(player, enemy, game.rules, game.turn)
    );
    expect(open('investigate')).to.deep.equal([capital]);
  });

  it('should only be sent to cities that are known, and never one of its own', async (): Promise<void> => {
    const { game, player, enemy, home, capital, addCity, send, open, settle } =
        await spying(),
      other = addCity(enemy, 8, 12);

    settle();
    expect(open('investigate')).to.deep.equal([capital]);
    // Which a diplomat doesn't do.
    expect(open('propaganda')).to.deep.equal([]);
    expect(send('investigate', other)).to.equal(null);
    expect(send('investigate', home)).to.equal(null);

    game.playerWorlds.getByPlayer(player).register(other.tile());
    expect(open('investigate')).to.have.members([capital, other]);
    // The rest is done in the capital, whatever is asked for.
    game.playerResearch.getByPlayer(enemy).addAdvance(Mathematics);
    expect(send('steal-technology', other)).to.equal(null);
  });

  it('should cost more the more careful it is, for what can go wrong', async (): Promise<void> => {
    const { game, player, enemy, at, addCity, capital, settle } =
      await spying();

    settle();

    const price = (name: MissionName, caution: any): number =>
      missionPrice(missionEntry(name)!, capital, player, caution, game);

    expect(price('expose-spy', 'immediately')).to.equal(90);
    expect(price('expose-spy', 'carefully')).to.equal(135);
    expect(price('expose-spy', 'safely')).to.equal(180);
    expect(price('investigate', 'safely')).to.equal(50);
    // By how many units they have, and by how large the city is.
    game.units.register(
      new Spearman(null, enemy, at(8, 15), game.rules),
      new Spearman(null, enemy, at(8, 15), game.rules)
    );
    expect(price('steal-plans', 'immediately')).to.equal(10 + 2 * 10);
    expect(price('propaganda', 'immediately')).to.equal(10 + 100 * 4);
    // By the map's width and height.
    expect(price('steal-map', 'immediately')).to.equal(10 + 20);
    // From the nearest of its own cities.
    addCity(player, 6, 5);
    expect(price('expose-spy', 'immediately')).to.equal(5 + 80);
  });

  it('should be likelier to get away with it the more careful it is', async (): Promise<void> => {
    const { game, player, enemy, settle } = await spying(),
      chances = (): (number | null)[] =>
        (['immediately', 'carefully', 'safely'] as const).map((caution) =>
          chanceOfSuccess(
            missionEntry('steal-technology')!,
            player,
            enemy,
            caution,
            game
          )
        );

    settle();
    // Eight in ten of 40, 55 and 65, and of a spy's 60, 75 and 85.
    expect(chances()).to.deep.equal([32, 44, 52]);
    settle(true);
    expect(chances()).to.deep.equal([48, 60, 68]);
  });

  it('should be listened to by its own people, and those with a worse government, and less in a capital', async (): Promise<void> => {
    const { game, player, enemy, capital, addCity, govern, rollEach } =
        await spying(),
      town = addCity(enemy, 7, 12, 4);

    // 3 for neither having any culture, throughout.
    govern(player, Republic);
    govern(enemy, Monarchy);
    expect(persuasion(town, player, game)).to.equal(3 + 10);
    // Not the same the other way round.
    govern(player, Monarchy);
    govern(enemy, Republic);
    expect(persuasion(town, player, game)).to.equal(3 - 10);
    govern(enemy, Monarchy);
    expect(persuasion(town, player, game)).to.equal(3);
    expect(persuasion(capital, player, game)).to.equal(3 - 40);

    // One of its four is one of the player's own, and is 20 likelier to listen.
    game.extension(foreigners).forPlayer(town, player).setCitizens(1);
    rollEach(0.229, 0.029, 0.029, 0.031);
    expect(isEnough(wonOver(town, player, game), town, game)).to.equal(true);
    rollEach(0.231, 0.029, 0.029, 0.031);
    expect(isEnough(wonOver(town, player, game), town, game)).to.equal(false);
  });

  it('should steal an advance that could be learnt next, or be caught at it', async (): Promise<void> => {
    const { game, player, enemy, rollEach, send, settle } = await spying(),
      research = game.playerResearch.getByPlayer(player),
      reasons = (): string[] =>
        attitudeReasons(game, enemy, player).map(({ cause }) => cause);

    settle();
    game.playerResearch.getByPlayer(enemy).addAdvance(Writing);
    game.playerResearch.getByPlayer(enemy).addAdvance(research.available()[0]);

    const [wanted] = research.available();

    // Caught: a diplomat gets away 40 times in a hundred.
    rollEach(0.4);

    const caught = send('steal-technology')!;

    expect(caught.caught).to.equal(true);
    expect(caught.succeeded).to.equal(false);
    expect(research.completed(wanted)).to.equal(false);
    expect(reasons()).to.include.members([
      'agent-caught',
      'agents-ever-caught',
    ]);

    // Got away with nothing, which nobody knows of.
    rollEach(0.39, 0.8);

    const failed = send('steal-technology')!;

    expect([failed.caught, failed.succeeded]).to.deep.equal([false, false]);

    rollEach(0.39, 0.79, 0);

    const stolen = send('steal-technology')!;

    expect(stolen.succeeded).to.equal(true);
    expect(stolen.advance).to.equal(wanted);
    expect(research.completed(wanted)).to.equal(true);
  });

  it('should plant a spy with an Intelligence Agency, one try at a time', async (): Promise<void> => {
    const { game, player, enemy, home, rollEach, roll, send, open, settle } =
      await spying();

    settle();
    expect(open('plant-spy')).to.deep.equal([]);
    game.cityImprovements.register(new IntelligenceAgency(home, game.rules));

    rollEach(0.5);
    expect(send('plant-spy')!.caught).to.equal(true);
    expect(watchFor(player, enemy, game)).to.be.instanceof(SpiesWatchedFor);
    expect(send('plant-spy')).to.equal(null);

    // They stop looking one turn in three: of the player's own.
    roll(0);
    game.rules.process(TurnStart, enemy);
    expect(watchFor(player, enemy, game)).to.not.equal(null);
    roll(0.34);
    game.rules.process(TurnStart, player);
    expect(watchFor(player, enemy, game)).to.not.equal(null);
    roll(0.33);
    game.rules.process(TurnStart, player);
    expect(watchFor(player, enemy, game)).to.equal(null);

    roll(0.49);
    expect(send('plant-spy')!.succeeded).to.equal(true);
    expect(spyOf(player, enemy, game)).to.be.instanceof(PlantedSpy);
    // One way.
    expect(spyOf(enemy, player, game)).to.equal(null);
    // The one there does the rest.
    expect(open('plant-spy')).to.deep.equal([]);
  });

  it('should lose a spy that is caught, and veterans should be caught less', async (): Promise<void> => {
    const { game, player, enemy, roll, send, settle, govern } = await spying(),
      chance = (): number | null =>
        chanceOfSuccess(
          missionEntry('steal-map')!,
          player,
          enemy,
          'immediately',
          game
        );

    settle(true);
    expect(chance()).to.equal(48);
    govern(player, Communism);
    expect(chance()).to.equal(56);

    // An ordinary one would be, by this.
    roll(0.65);
    expect(send('steal-map')!.caught).to.equal(false);
    roll(0.7);
    expect(send('steal-map')!.caught).to.equal(true);
    expect(spyOf(player, enemy, game)).to.equal(null);
  });

  it('should bring back the map, and the plans until the turn is over', async (): Promise<void> => {
    const { game, player, enemy, at, roll, send, settle } = await spying(),
      map = game.playerWorlds.getByPlayer(player),
      guard = new Spearman(null, enemy, at(8, 15), game.rules);

    game.units.register(guard);
    game.playerWorlds.getByPlayer(enemy).register(at(9, 18));
    settle(true);
    roll(0);

    expect(map.includes(at(9, 18))).to.equal(false);
    send('steal-map');
    expect(map.includes(at(9, 18))).to.equal(true);

    expect(canSee(player, at(8, 15), game)).to.equal(false);
    send('steal-plans');
    expect(canSee(player, at(8, 15), game)).to.equal(true);
    expect(canSee(player, at(8, 16), game)).to.equal(false);

    game.turn.increment();
    expect(canSee(player, at(8, 15), game)).to.equal(false);
  });

  it('should halve what a city has made', async (): Promise<void> => {
    const { game, capital, roll, send, open, settle } = await spying(),
      progress = game.cityBuilds.getByCity(capital).progress();

    settle(true);
    progress.set(0);
    // Nothing to spoil.
    expect(open('sabotage')).to.deep.equal([]);

    progress.add(new Production(15));
    roll(0);
    // Ten tiles, and ten for each shield.
    expect(send('sabotage')!.gold).to.equal(160);
    expect(progress.value()).to.equal(7);
  });

  it('should win a city over with three quarters of its people, and never the people of a democracy', async (): Promise<void> => {
    const {
        game,
        player,
        enemy,
        at,
        addCity,
        roll,
        rollEach,
        send,
        open,
        settle,
        govern,
      } = await spying(),
      town = addCity(enemy, 7, 12, 4);

    game.playerWorlds.getByPlayer(player).register(town.tile());
    settle(true);

    // Neither has any culture, so 3 in a hundred each, as a government's own kind is neither for nor against.
    rollEach(0.029, 0.029, 0.031, 0.031);
    expect(send('propaganda', town)!.succeeded).to.equal(false);
    expect(town.player()).to.equal(enemy);

    // The two who listened are unhappy for a few turns, and another try that wins over nobody changes nothing.
    const strain = game.extension(cityStrains).getByCity(town)!,
      unhappy = (): number =>
        town
          .yields()
          .filter((face: any) => face instanceof PropagandaUnhappiness)
          .reduce((total: number, face: any) => total + face.value(), 0);

    expect(unhappy()).to.equal(2);
    rollEach(1, 1, 1, 1);
    expect(send('propaganda', town)!.succeeded).to.equal(false);
    expect([strain.swayed(), strain.swayedTurns()]).to.deep.equal([2, 6]);

    // For five of their own turns, as each is counted once it has started, and then there is nothing left to save.
    const felt = Array.from({ length: 6 }, (): number => {
      game.rules.process(TurnStart, enemy);

      // Not how many are unhappy, as the city goes hungry meanwhile.
      return strain.swayed();
    });

    expect(felt).to.deep.equal([2, 2, 2, 2, 2, 0]);
    expect(game.extension(cityStrains).getByCity(town)).to.equal(null);

    // A Courthouse, or a unit there, and nobody listens.
    game.cityImprovements.register(new Courthouse(town, game.rules));
    roll(0);
    expect(send('propaganda', town)!.succeeded).to.equal(false);
    game.cityImprovements.unregister(...game.cityImprovements.getByCity(town));
    game.units.register(new Spearman(null, enemy, at(7, 12), game.rules));
    expect(send('propaganda', town)!.succeeded).to.equal(false);
    game.units.unregister(...game.units.getByTile(at(7, 12)));

    govern(enemy, Democracy);
    expect(open('propaganda')).to.deep.equal([]);
    govern(enemy, Communism);
    govern(player, Communism);

    // 10 for a veteran and 3 for the culture.
    rollEach(0.129, 0.129, 0.129, 0.131);

    const outcome = send('propaganda', town)!;

    expect([outcome.succeeded, outcome.caught]).to.deep.equal([true, false]);
    expect(town.player()).to.equal(player);
  });

  it('should find out a spy, if there is one', async (): Promise<void> => {
    const { game, player, enemy, roll, send, settle } = await spying();

    settle(true);
    roll(0);
    expect(send('expose-spy')!.succeeded).to.equal(false);

    game.interactions.register(
      new PlantedSpy(enemy, player, game.rules, game.turn)
    );
    expect(send('expose-spy')!.succeeded).to.equal(true);
    expect(spyOf(enemy, player, game)).to.equal(null);
    expect(spyOf(player, enemy, game)).to.not.equal(null);
  });

  it('should have a computer player that is strong enough go to war over it', async (): Promise<void> => {
    const { game, player, enemy, at, roll, send, settle } = await spying(),
      dependencies = dependenciesOf(game);

    settle(true);
    // The peace they signed is kept a while.
    roll(0.99);
    expect(send('steal-map')!.war).to.equal(false);
    expect(atWar(dependencies, player, enemy)).to.equal(false);

    Array.from({ length: 30 }).forEach(() => game.turn.increment());

    const army = (owner: Player, x: number): Swordman[] =>
        Array.from(
          { length: 12 },
          () => new Swordman(null, owner, at(x, 5), game.rules)
        ),
      caughtAgain = (): boolean | undefined => {
        game.interactions.register(
          new PlantedSpy(player, enemy, game.rules, game.turn)
        );

        return send('steal-map')!.war;
      };

    // Not with somebody stronger than they are.
    game.units.register(...army(player, 1));
    expect(caughtAgain()).to.equal(false);

    game.units.register(...army(enemy, 11), ...army(enemy, 11));
    expect(caughtAgain()).to.equal(true);
    expect(atWar(dependencies, player, enemy)).to.equal(true);
  });

  it('should offer a player each civilization they have somebody to send against', async (): Promise<void> => {
    const { game, player, enemy, addPlayer, addCity } = await spying(),
      stranger = addPlayer(),
      targets = (): Player[] =>
        player
          .actions()
          .filter((action) => action instanceof SendAgent)
          .map((action) => action.value() as Player);

    game.cityImprovements.register(
      new Palace(addCity(stranger, 5, 17), game.rules)
    );
    expect(targets()).to.deep.equal([enemy]);
  });
});
