import City from '@civ-clone/core-city/City';
import { Conscript, Elite, Veteran } from '../../unit/UnitImprovements';
import { Game } from '@civ-clone/core-game';
import Unit from '@civ-clone/core-unit/Unit';
import { TURNS_A_CITIZEN, cityStrains } from '../CityStrain';
import { foreigners } from '../../culture/Foreigners';
import governmentOf from '../../government/lib/governmentOf';
import { obeys } from './hurry';
import { unitEntry, unitTable } from '../../unit/unitTable';

/** How many citizens a city needs to draft one: more than a town has. */
export const SMALLEST = 7;

const kinds = unitTable.filter(({ abilities }) =>
  abilities?.includes('draftable')
);

/** The best unit `city` could build that can be drafted: the best defender, then the best attacker. */
export const draftable = (
  city: City,
  { cityBuilds, playerResearch }: Pick<Game, 'cityBuilds' | 'playerResearch'>
): typeof Unit | null => {
  const research = playerResearch.getByPlayer(city.player());

  // Cheaper than all a city could build, and mostly the end of it.
  if (
    !kinds.some(
      ({ advance }) => advance === undefined || research.completed(advance)
    )
  ) {
    return null;
  }

  const [best] = cityBuilds
    .getByCity(city)
    .available()
    .map((buildItem) => unitEntry(buildItem.item() as unknown as typeof Unit))
    .filter((entry) => entry?.abilities?.includes('draftable'))
    .sort(
      (a, b) =>
        b!.defence - a!.defence || b!.attack - a!.attack || a!.cost - b!.cost
    );

  return best?.unit ?? null;
};

/** What `city` would draft now, or `null`: only so many each turn, by its government, and of its owner's own people. */
export const canDraft = (city: City, game: Game): typeof Unit | null => {
  const size = game.cityGrowth.getByCity(city).size();

  if (size < SMALLEST || !obeys(city, game)) {
    return null;
  }

  const strain = game.extension(cityStrains).getByCity(city),
    drafted =
      strain?.draftedOn() === game.turn.value() ? strain.draftedThen() : 0,
    others = game
      .extension(foreigners)
      .getByCity(city)
      .filter((entry) => entry.player() !== city.player())
      .reduce((total, entry) => total + entry.citizens(), 0);

  return drafted < governmentOf(city.player(), game).draft && others < size
    ? draftable(city, game)
    : null;
};

/** One citizen becomes a conscript, which can't move this turn. */
export const draft = (city: City, game: Game): Unit | null => {
  const UnitType = canDraft(city, game);

  if (UnitType === null) {
    return null;
  }

  const unit = new UnitType(city, city.player(), city.tile(), game.rules);

  // Barracks train nobody who is only taken off the street.
  game.unitImprovements.unregister(
    ...game.unitImprovements
      .getByUnit(unit)
      .filter(
        (improvement) =>
          improvement instanceof Veteran || improvement instanceof Elite
      )
  );
  game.unitImprovements.register(new Conscript(unit));
  unit.moves().set(0);
  unit.setActive(false);
  game
    .extension(cityStrains)
    .forCity(city)
    .draft(game.turn.value(), TURNS_A_CITIZEN);
  game.cityGrowth.getByCity(city).shrink(unit);
  game.engine.emit('city:drafted', city, unit);

  return unit;
};

export default draft;
