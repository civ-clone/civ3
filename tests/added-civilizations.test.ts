import { Alphabet, WarriorCode } from '../science/Advances';
import {
  addCivilizations,
  civilizationEntry,
  civilizationTable,
} from '../civilization/civilizationTable';
import { Communism, Monarchy } from '../government/Governments';
import { CityNameRegistry } from '@civ-clone/core-civilization/CityNameRegistry';
import Civilization from '@civ-clone/core-civilization/Civilization';
import { Greek } from '../civilization/Civilizations';
import { Scout } from '../unit/Units';
import Spawn from '@civ-clone/core-player/Rules/Spawn';
import { buildableBy } from '../unit/lib/civilizationUnits';
import { dependenciesOf } from '../diplomacy/registerRules';
import { expect } from 'chai';
import { hasCivilizationTrait } from '../civilization/lib/hasCivilizationTrait';
import { leadership } from '../diplomacy/lib/standing';
import { defaultGame } from '@civ-clone/core-game';
import registerCityNames from '../civilization/registerCityNames';
import { setUp } from './lib/game';

class Atlantean extends Civilization {}

const atlantean = {
  civilization: Atlantean,
  traits: ['expansionist', 'militaristic'],
  advances: [Alphabet, WarriorCode],
  favours: Monarchy,
  shuns: Communism,
  cultureGroup: 'mediterranean',
} as Parameters<typeof addCivilizations>[0][number];

describe('a civilization an add-on brings', function (): void {
  this.timeout(20000);

  it('should be as the add-on says, from when it does', async (): Promise<void> => {
    const { game, addPlayer, at } = await setUp(),
      player = addPlayer(),
      research = game.playerResearch.getByPlayer(player),
      expansionist = () => [
        hasCivilizationTrait(player, 'expansionist'),
        buildableBy(Scout, Atlantean),
      ];

    player.setCivilization(new Atlantean());
    expect(expansionist()).to.deep.equal([false, false]);
    addCivilizations([atlantean]);
    expect(expansionist()).to.deep.equal([true, true]);

    game.rules.process(Spawn, player, at(8, 8));
    expect(
      [Alphabet, WarriorCode].map((advance) => research.completed(advance))
    ).to.deep.equal([true, true]);
    expect(
      game.units.getByPlayer(player).some((unit) => unit instanceof Scout)
    ).to.equal(true);
    // Nothing is said of how ready it is to fight, and nobody leads it.
    expect(leadership(dependenciesOf(game), player)).to.equal(0);
  });

  it('should not be listed with the rules’ own, nor change them', (): void => {
    const own = civilizationEntry(Greek);

    addCivilizations([atlantean, { ...atlantean, civilization: Greek }]);
    expect(civilizationEntry(Greek) === own).to.equal(true);
    expect(
      civilizationTable.some(({ civilization }) => civilization === Atlantean)
    ).to.equal(false);
  });

  it('should find no spare name for a city that one of the rules’ own has', (): void => {
    const names = new CityNameRegistry();

    // As their packages do for some.
    defaultGame.cityNames
      .filter((name) => name.civilization() !== null)
      .forEach((name) => names.register(name));
    registerCityNames(names);

    const owned = names
      .filter((name) => name.civilization() !== null)
      .map((name) => name.name());

    expect(
      names
        .filter(
          (name) => name.civilization() === null && owned.includes(name.name())
        )
        .map((name) => name.name())
    ).to.deep.equal([]);
  });
});
