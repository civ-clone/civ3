import {
  Aqueduct,
  Capitalization,
  CityWalls,
  Harbour,
  Palace,
} from '../city-improvement/CityImprovements';
import {
  Archer,
  Bomber,
  Galley,
  Nuclear,
  Paratrooper,
  Privateer,
  Tank,
} from '../unit/Units';
import { LeonardosWorkshop, Longevity, Pyramids } from '../wonder/Wonders';
import { EffectDescription } from '@civ-clone/core-rule/Description';
import { HeroicEpic } from '../wonder/SmallWonders';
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
    ).to.include({ value: 6, unless: 'fresh_water' });
    expect(typesOf(Palace)).to.include('relocates');
    expect(typesOf(HeroicEpic)).to.include('one_each');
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

  it('should say no more than they do', (): void => {
    // Its own city alone grows by two.
    expect(
      saidOf(Longevity).find(({ type }) => type === 'grows_by_two')
    ).not.to.have.property('scope');
    // Walls do nothing above a town's size, against bombardment either.
    expect(
      saidOf(CityWalls).find(({ type }) => type === 'bombard_defence')
    ).to.include({ where: 'town' });
  });

  it('should say what a unit can do beyond its numbers', (): void => {
    expect(typesOf(Tank)).to.include.members(['unit_ability', 'zone_shot']);
    expect(saidOf(Galley).map(({ ability }) => ability)).to.eql([
      'sinksInSea',
      'sinksInOcean',
    ]);
    expect(saidOf(Bomber).find(({ type }) => type === 'bombards')).to.include({
      value: 12,
      range: 10,
      rate: 3,
    });
    expect(typesOf(Archer)).to.include('bombards_in_defence');
    expect(typesOf(Privateer)).to.not.include.members(['bombards_in_defence']);
    expect(typesOf(Paratrooper)).to.include('drops');
    expect(
      saidOf(Nuclear).find(({ type }) => type === 'nuclear_strike')
    ).to.include({ reach: 'world' });
  });

  it('should give no number a page can’t be sent', (): void => {
    expect(
      described.filter((effect) =>
        Object.values(effect).some(
          (value) => typeof value === 'number' && !Number.isFinite(value)
        )
      )
    ).to.eql([]);
  });
});
