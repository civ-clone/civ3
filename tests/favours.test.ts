import {
  Aqueduct,
  Barracks,
  Factory,
  Harbour,
  Library,
  Marketplace,
  Temple,
} from '../city-improvement/CityImprovements';
import {
  Archer,
  Battleship,
  Bomber,
  Cannon,
  Explorer,
  Settlers,
  Spearman,
  Warrior,
  Workers,
} from '../unit/Units';
import { Ottoman, Roman, Zulu } from '../civilization/Civilizations';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import { FAVOURED } from '../computer-player/Rules/Player/favours';
import { Pyramids } from '../wonder/Wonders';
import { civilizationTable } from '../civilization/civilizationTable';
import { expect } from 'chai';
import { favouredBy } from '../computer-player/lib/favours';
import { setUp } from './lib/game';

describe('what a civilization’s cities favour', function (): void {
  this.timeout(20000);

  it('should sort what they build', (): void => {
    expect(
      [
        Archer,
        Spearman,
        Warrior,
        Cannon,
        Settlers,
        Workers,
        Battleship,
        Bomber,
        Explorer,
        Aqueduct,
        Factory,
        Temple,
        Library,
        Marketplace,
        Harbour,
        Barracks,
        Pyramids,
      ].map(favouredBy)
    ).to.eql([
      ['offence'],
      ['defence'],
      ['offence', 'defence'],
      ['artillery'],
      ['settlers'],
      ['workers'],
      ['naval'],
      ['air'],
      ['exploration'],
      ['growth'],
      ['production'],
      ['happiness', 'culture'],
      ['science', 'culture'],
      ['trade'],
      ['growth', 'trade'],
      [],
      [],
    ]);
  });

  it('should have every civilization favour something, and count it once', async (): Promise<void> => {
    expect(
      civilizationTable.filter(({ builds }) => (builds ?? []).length === 0)
    ).to.have.length(0);

    const { game, player } = await setUp(),
      weight = (Civ: new () => any, item: object): number => {
        player.setCivilization(new Civ());

        return game.rules
          .getById('civ3-computer-player:player/build-weight/civilization')!
          .validate(player, item)
          ? FAVOURED
          : 1;
      },
      total = (Civ: new () => any, item: object): number => {
        player.setCivilization(new Civ());

        return game.rules
          .process(BuildWeight, player, item)
          .reduce((all: number, each: number) => all * each, 1);
      };

    // Both an attacker and a defender, which the Romans favour.
    expect(weight(Roman, Warrior)).to.equal(FAVOURED);
    expect(
      [Cannon, Temple, Archer].map((item) => [
        weight(Ottoman, item),
        weight(Zulu, item),
      ])
    ).to.eql([
      [FAVOURED, 1],
      [FAVOURED, 1],
      [1, FAVOURED],
    ]);
    expect(total(Ottoman, Aqueduct) * FAVOURED).to.be.closeTo(
      total(Roman, Aqueduct),
      0.0001
    );
  });
});
