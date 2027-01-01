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
  ChasquiScout,
  Explorer,
  Infantry,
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

// Each civilization's, in the table's order, by the first three letters.
const ROWS = [
  'off,def,gro,pro',
  'gro,pro,cul',
  'nav,sci,tra,cul',
  'def,gro,sci',
  'off,sci,cul',
  'air,gro,sci',
  'gro,pro,sci',
  'air,gro,pro,cul',
  'off,nav,hap',
  'hap,tra,cul',
  'gro,wea,tra,cul',
  'off,wea,tra',
  'off,gro,exp',
  'off',
  'gro,pro,tra',
  'nav,wea,tra,cul',
  'off,pro',
  'nav,tra,exp,cul',
  'off,nav',
  'art,hap',
  'off,pro,cul',
  'gro,cul',
  'nav,gro',
  'art,wea,tra',
  'sci,cul',
  'off,tra',
  'def,nav,pro',
  'nav,wea,tra,exp',
  'def,nav,hap,tra,cul',
  'off,wor,wea,cul',
  'def,wor,pro,cul',
];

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
        Infantry,
        ChasquiScout,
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
      ['offence'],
      ['artillery'],
      ['settlers'],
      ['workers'],
      ['naval'],
      ['air'],
      ['exploration'],
      ['offence', 'defence'],
      ['offence', 'exploration'],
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

  it('should have the thirty-one civilizations favour what the original says', (): void => {
    expect(
      civilizationTable.map(({ builds }) =>
        (builds ?? []).map((sort) => sort.slice(0, 3)).join()
      )
    ).to.eql(ROWS);
  });

  it('should make more of what its civilization favours, however many ways', async (): Promise<void> => {
    const { game, player } = await setUp(),
      weigh = (Civ: new () => any, item: object): number => {
        player.setCivilization(new Civ());

        return game.rules
          .process(BuildWeight, player, item)
          .reduce((all: number, each: number) => all * each, 1);
      };

    // For attack and for defence, both of which the Romans favour, and the Zulu the one.
    expect(weigh(Roman, Infantry)).to.be.closeTo(
      weigh(Ottoman, Infantry) * FAVOURED,
      0.0001
    );
    expect(weigh(Zulu, Infantry)).to.equal(weigh(Roman, Infantry));
    expect(weigh(Ottoman, Cannon)).to.be.closeTo(
      weigh(Roman, Cannon) * FAVOURED,
      0.0001
    );
    expect(weigh(Zulu, Aqueduct)).to.be.closeTo(
      weigh(Roman, Aqueduct) / FAVOURED,
      0.0001
    );
  });
});
