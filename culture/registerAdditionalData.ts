import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import { Game, defaultGame } from '@civ-clone/core-game';
import { cultureOf, nextExpansion } from './lib/borders';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import Player from '@civ-clone/core-player/Player';
import { empireCulture } from './lib/standing';
import { foreigners } from './Foreigners';

/** A city's culture and people, as a client shows them. */
export type CityCulture = {
  /** What its owner has gathered there, and what its borders grow at next, or `null` when they never will. */
  gathered: number;
  next: number | null;
  /** Its citizens of other civilizations, and how many of them resist. */
  foreigners: { player: Player; citizens: number; resisting: number }[];
};

export const cityCulture = (city: City, game: Game): CityCulture => {
  const gathered = cultureOf(city, game);

  return {
    gathered,
    next: nextExpansion(gathered),
    foreigners: game
      .extension(foreigners)
      .getByCity(city)
      .filter((entry) => entry.citizens() > 0)
      .map((entry) => ({
        player: entry.player(),
        citizens: entry.citizens(),
        resisting: entry.resisting(),
      })),
  };
};

export const getAdditionalData = (
  game: Game = defaultGame
): AdditionalData[] => [
  new AdditionalData(City, 'heritage', (city: City) => cityCulture(city, game)),
  new AdditionalData(Player, 'culture', (player: Player) =>
    empireCulture(player, game)
  ),
];

export const register = (
  game: Game = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
