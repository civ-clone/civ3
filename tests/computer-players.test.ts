import {
  Alphabet,
  Monarchy,
  Mysticism,
  Polytheism,
  WarriorCode,
} from '../science/Advances';
import {
  Despotism,
  Monarchy as MonarchyGovernment,
} from '../government/Governments';
import { Settlers, Warrior } from '../unit/Units';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import { Pyramids } from '../wonder/Wonders';
import { expect } from 'chai';
import { mayMakeSettlers } from '../computer-player/lib/settling';
import { scienceRateWanted } from '@civ-clone/base-strategy-ai/Rules/ScienceRateWanted';
import { setUp } from './lib/game';
import toGovernment from '../computer-player/lib/toGovernment';

const at = (gold: number) => ({ luxuries: 1, gold, scienceBias: 0, turn: 10 });

describe('computer players', function (): void {
  this.timeout(20000);

  it('should found cities before they start Wonders', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      weigh = (item: unknown): number =>
        game.rules
          .process(BuildWeight, player, item as object)
          .reduce((total: number, weight: number) => total * weight, 1);

    addCity(player, 5, 5);
    expect(weigh(Pyramids)).to.equal(0);
    expect(weigh(Warrior)).to.be.greaterThan(0);
    game.turn.increment();
    while (game.turn.value() < 100) {
      game.turn.increment();
    }
    expect(weigh(Pyramids)).to.be.greaterThan(0);
  });

  it('should send Settlers only from cities with the people for them', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      small = addCity(player, 5, 5),
      large = addCity(player, 10, 5, 3),
      offers = (city: any): boolean =>
        game.cityBuilds
          .getByCity(city)
          .available()
          .some((item: any) => item.item() === Settlers);

    expect(mayMakeSettlers(small, game)).to.equal(false);
    expect(offers(small)).to.equal(false);
    expect(offers(large)).to.equal(true);
  });

  it('should make for the nearest government', async (): Promise<void> => {
    const { game, player } = await setUp(),
      research = game.playerResearch.getByPlayer(player);

    [WarriorCode, Mysticism].forEach((advance) => research.addAdvance(advance));

    const wanted = toGovernment(research);

    expect(wanted.has(Polytheism)).to.equal(true);
    expect(wanted.has(Monarchy)).to.equal(true);
    expect(wanted.has(Alphabet)).to.equal(false);
    [Polytheism, Monarchy].forEach((advance) => research.addAdvance(advance));
    expect(toGovernment(research).size).to.equal(0);
  });

  it('should put what they hold over a reserve into learning, where gold hurries nothing', async (): Promise<void> => {
    const { game, player, addCity } = await setUp(),
      government = game.playerGovernments.getByPlayer(player);

    addCity(player, 5, 5);
    government.set(new Despotism());
    expect(scienceRateWanted(game.rules, player, at(200))).to.equal(9);
    expect(scienceRateWanted(game.rules, player, at(20))).to.equal(null);
    government.set(new MonarchyGovernment());
    expect(scienceRateWanted(game.rules, player, at(200))).to.equal(null);
  });
});
