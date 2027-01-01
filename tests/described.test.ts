import {
  Aqueduct,
  Capitalization,
  CityWalls,
  Harbour,
  Palace,
} from '../city-improvement/CityImprovements';
import { Galley, Tank } from '../unit/Units';
import { LeonardosWorkshop, Pyramids } from '../wonder/Wonders';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import { Naval } from '../unit/Types';
import { allBuildings } from '../city-improvement/lib/buildings';
import { expect } from 'chai';
import { setUp } from './lib/game';

describe('What the rules say they do', function (): void {
  this.timeout(20000);

  let described: EffectDescription[] = [];

  // By their types, and what else tells them apart.
  const saidOf = (subject: Function): EffectDescription[] =>
      described.filter((effect) => effect.subject === subject),
    typesOf = (subject: Function): string[] =>
      saidOf(subject).map(({ type }) => type);

  before(async (): Promise<void> => {
    const { game } = await setUp();

    described = game.rules
      .entries()
      .filter((rule) => rule.enabled())
      .flatMap((rule) => [...rule.descriptions()]) as EffectDescription[];
  });

  it('should say what every building and Wonder does, beyond its culture', (): void => {
    expect(
      allBuildings
        .filter(({ building }) =>
          typesOf(building).every((type) => type === 'city_yield')
        )
        .map(({ building }) => building.name)
    ).to.eql([]);
  });

  it('should say each of them once', (): void => {
    const seen = new Set<string>(),
      twice = described
        .filter(({ subject }) =>
          allBuildings.some(({ building }) => building === subject)
        )
        .map((effect) =>
          JSON.stringify(effect, (_, value) =>
            typeof value === 'function' ? value.name : value
          )
        )
        .filter((effect) => seen.size === seen.add(effect).size);

    expect(twice).to.eql([]);
  });

  it('should say what the plainest of them do', (): void => {
    expect(
      saidOf(Aqueduct).find(({ type }) => type === 'size_limit')
    ).to.include({ value: 6 });
    expect(typesOf(Palace)).to.include.members(['one_each', 'relocates']);
    expect(saidOf(Capitalization).map(({ value }) => value)).to.eql([4, 2]);
    expect(
      saidOf(Harbour).find(({ type }) => type === 'veteran_units')
    ).to.include({ unit: Naval });
    expect(
      saidOf(CityWalls).find(({ type }) => type === 'defence_multiplier')
    ).to.include({ value: 1.5, where: 'town' });
    expect(saidOf(Pyramids).find(({ type }) => type === 'acts_as')).to.include({
      scope: 'continent',
    });
    expect(typesOf(LeonardosWorkshop)).to.include('halves_upgrades');
  });

  it('should say what a unit can do beyond its numbers', (): void => {
    expect(typesOf(Tank)).to.include.members(['unit_ability', 'zone_shot']);
    expect(saidOf(Galley).map(({ ability }) => ability)).to.eql([
      'sinksInSea',
      'sinksInOcean',
    ]);
  });
});
