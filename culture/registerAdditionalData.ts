import {
  AdditionalDataRegistry,
  instance as additionalDataRegistryInstance,
} from '@civ-clone/core-data-object/AdditionalDataRegistry';
import { Game, defaultGame } from '@civ-clone/core-game';
import { cultureOf, nextExpansion } from './lib/borders';
import AdditionalData from '@civ-clone/core-data-object/AdditionalData';
import City from '@civ-clone/core-city/City';
import { Contact } from '@civ-clone/library-diplomacy/Interactions';
import Player from '@civ-clone/core-player/Player';
import PlayerTile from '@civ-clone/core-player-world/PlayerTile';
import { empireCulture } from './lib/standing';
import { foreigners } from './Foreigners';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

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
  // Whether the player knows whose land a tile they know is.
  new AdditionalData(PlayerTile, 'holderMet', (playerTile: PlayerTile) => {
    const player = playerTile.player(),
      holder = game.extension(tileOwners).ownerOf(playerTile.tile());

    return (
      holder !== null &&
      (holder === player ||
        game.interactions
          .getByPlayers(player, holder)
          .some((interaction) => interaction instanceof Contact))
    );
  }),
];

export const register = (
  game: Game = defaultGame,
  additionalDataRegistry: AdditionalDataRegistry = additionalDataRegistryInstance
): void => additionalDataRegistry.register(...getAdditionalData(game));

// The plugin loader imports each package for this side effect.
register();

export default register;
