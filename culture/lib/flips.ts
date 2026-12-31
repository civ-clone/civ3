import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { Palace } from '../../city-improvement/CityImprovements';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { Land } from '../../unit/Types';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import {
  civilDisorder,
  leaderCelebration,
} from '../../city-happiness/lib/cityStatus';
import { civ1Distance } from '../../world/lib/civ1Distance';
import { cultureOf } from './borders';
import { empireCulture } from './standing';
import { foreigners } from '../Foreigners';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

export type FlipsGame = Pick<
  Game,
  | 'cities'
  | 'cityImprovements'
  | 'extension'
  | 'pendingEffects'
  | 'players'
  | 'units'
>;

/** The land units in `city` that can fight: what keeps a city from going over, and its people from resisting. */
export const garrisonOf = (
  city: City,
  { units }: Pick<Game, 'units'>
): Unit[] =>
  units.getByTile(city.tile()).filter(
    (unit) =>
      unit.player() === city.player() &&
      unit instanceof Land &&
      !unit.hasTrait(NonCombatant) &&
      // An army with nobody in it holds nothing.
      unit.defence().value() > 0
  );

export const capitalOf = (
  player: Player,
  { cityImprovements }: Pick<Game, 'cityImprovements'>
): City | null =>
  cityImprovements
    .getByType(Palace)
    .find(
      (palace) =>
        palace.city().player() === player && !palace.city().destroyed()
    )
    ?.city() ?? null;

/** The chance in a turn that a city goes over to a rival, from the numbers it depends on. */
export const flipChance = ({
  citizens,
  resisting,
  tiles,
  moreCultureHere,
  mood,
  theirCulture,
  ourCulture,
  garrison,
  toTheirCapital,
  toOurCapital,
}: {
  /** The rival's people in the city, those of them that resist included, and those tiles round it within their borders. */
  citizens: number;
  resisting: number;
  tiles: number;
  /** Whether the rival has gathered more culture in this city than its owner has. */
  moreCultureHere: boolean;
  mood: 'disorder' | 'celebrating' | 'calm';
  theirCulture: number;
  ourCulture: number;
  garrison: number;
  toTheirCapital: number;
  toOurCapital: number;
}): number => {
  const drawn =
      (citizens + resisting + tiles) *
      (moreCultureHere ? 2 : 1) *
      { calm: 1, celebrating: 0.5, disorder: 2 }[mood] *
      (theirCulture / Math.max(1, ourCulture)),
    distance = Math.min(
      8000,
      Math.max(500, 2000 * (toTheirCapital / Math.max(1, toOurCapital)))
    );

  return Math.max(0, (drawn - garrison) / distance);
};

/** The chance that `city` goes over to `rival` this turn. */
export const chanceOfFlip = (
  city: City,
  rival: Player,
  game: FlipsGame
): number => {
  const owner = city.player(),
    ours = capitalOf(owner, game),
    theirs = capitalOf(rival, game);

  if (ours === city || theirs === null) {
    return 0;
  }

  const people = game.extension(foreigners).of(city, rival),
    owners = game.extension(tileOwners),
    citizens = people?.citizens() ?? 0,
    tiles = city
      .tiles()
      .entries()
      .filter((tile) => owners.ownerOf(tile) === rival).length;

  // Most cities, most turns: nothing of the rival's is near.
  if (citizens === 0 && tiles === 0) {
    return 0;
  }

  return flipChance({
    citizens,
    resisting: people?.resisting() ?? 0,
    tiles,
    moreCultureHere: (people?.culture() ?? 0) > cultureOf(city, game),
    mood:
      civilDisorder(city, game.pendingEffects) !== null
        ? 'disorder'
        : leaderCelebration(city, game.pendingEffects) !== null
        ? 'celebrating'
        : 'calm',
    theirCulture: empireCulture(rival, game),
    ourCulture: empireCulture(owner, game),
    garrison: garrisonOf(city, game).length,
    toTheirCapital: civ1Distance(theirs.tile(), city.tile()),
    toOurCapital: ours === null ? 1 : civ1Distance(ours.tile(), city.tile()),
  });
};

export default chanceOfFlip;
