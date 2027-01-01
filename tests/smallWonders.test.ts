import { Condition } from '@civ-clone/core-requirement/Requirement';
import {
  ForbiddenPalace,
  HeroicEpic,
  MilitaryAcademy,
  Pentagon,
  SecretPoliceHq,
  WallStreet,
} from '../wonder/SmallWonders';
import { describedRequirements } from '../wonder/Requirements';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import { Production } from '../city/Yields';
import { expect } from 'chai';
import { Setting, setUp } from './lib/game';
import Player from '@civ-clone/core-player/Player';
import { citiesNeeded } from '../wonder/Rules/City/build';
import { worldSizes } from '../world/lib/worldSize';

/** Six more cities, as the Palace's helper needs seven in a world this small. */
const sixMore = ({ addCity }: Setting, player: Player, y: number): void =>
  [1, 3, 5, 7, 9, 11].forEach((x) => addCity(player, x, y));

describe('small Wonders', function (): void {
  this.timeout(20000);

  it('should each say what they need that is no building of their own city', (): void => {
    const needs = (subject: unknown): string[] =>
      describedRequirements
        .filter((entry) => entry.subject === subject)
        .flatMap(({ targets }) =>
          targets.map((target) =>
            target instanceof Condition ? target.id : target.name
          )
        );

    expect(needs(Pentagon)).to.eql(['civ3-wonder:armies-3']);
    expect(needs(HeroicEpic)).to.eql(['civ3-wonder:victorious-army']);
    expect(needs(MilitaryAcademy)).to.eql(['civ3-wonder:victorious-army']);
    expect(needs(ForbiddenPalace)).to.eql(['civ3-wonder:many-cities']);
    expect(needs(SecretPoliceHq)).to.eql([
      'Communism',
      'civ3-wonder:many-cities',
    ]);
    expect(needs(WallStreet)).to.eql(['StockExchange']);
  });

  it('should be one to a civilization, however many of its cities were building one', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity } = setting;

    sixMore(setting, player, 1);
    sixMore(setting, enemy, 18);

    const builds = [
        addCity(player, 5, 5),
        addCity(player, 12, 5),
        addCity(enemy, 5, 12),
      ].map((city) => {
        const build = game.cityBuilds.getByCity(city);

        build.build(ForbiddenPalace as any);
        build.progress().set(50);

        return build;
      }),
      [first, second, theirs] = builds;

    first.progress().set(first.cost().value());
    first.check();

    expect(
      game.cityImprovements
        .getByCity(first.city())
        .some((improvement) => improvement instanceof ForbiddenPalace)
    ).to.equal(true);
    // What the other had gathered is kept for whatever it builds instead.
    expect([second.building() === null, second.progress().value()]).to.eql([
      true,
      50,
    ]);
    expect(theirs.building()?.item() === (ForbiddenPalace as any)).to.equal(
      true
    );
  });

  it('should not be built again in a city that comes to its player with one under way', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, enemy, addCity } = setting;

    sixMore(setting, player, 1);
    sixMore(setting, enemy, 18);

    const [ours, theirs] = [addCity(player, 5, 5), addCity(enemy, 12, 5, 3)],
      built = new ForbiddenPalace(ours, game.rules),
      build = game.cityBuilds.getByCity(theirs);

    game.cityImprovements.register(built);
    build.build(ForbiddenPalace as any);
    build.progress().set(build.cost().value() - 1);
    // As a city that changes hands with its build kept, and one in a game saved with two of them under way, have it.
    (theirs as any)._player = player;

    expect(theirs.player() === player).to.equal(true);
    game.rules.process(ProcessYield, new Production(10), theirs, [] as any);

    expect(build.building() === null).to.equal(true);
    expect(
      game.cityImprovements.getByType(ForbiddenPalace as any).length
    ).to.equal(1);
  });

  it('should need half the best number of cities for a second Palace', async (): Promise<void> => {
    const setting = await setUp(),
      { game, player, addCity } = setting,
      city = addCity(player, 5, 5),
      available = (): boolean =>
        game.cityBuilds
          .getByCity(city)
          .available()
          .some((item) => item.item() === (ForbiddenPalace as any));

    expect(available()).to.equal(false);
    sixMore(setting, player, 1);
    expect(available()).to.equal(true);

    expect(
      worldSizes.map(({ optimalCities }) => Math.floor(optimalCities / 2))
    ).to.eql([7, 8, 10, 14, 18]);
    expect(citiesNeeded(null)).to.equal(10);
  });
});
