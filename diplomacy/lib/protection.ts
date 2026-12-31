import {
  pactsOf,
  protectorsOf,
  protects,
} from '@civ-clone/base-deal-term-mutual-protection/protectors';
import AidGiven from '../Records/AidGiven';
import { Contact } from '../Interactions';
import { agreements } from '@civ-clone/core-agreement/Agreement';
import Dependencies from './Dependencies';
import Game from '@civ-clone/core-game/Game';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { atWar, haveMet } from './standing';
import { declareWar } from './declareWar';
import { endAgreement } from '@civ-clone/core-agreement/agreeing';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';

const dependenciesFor = (game: Game): Dependencies =>
  ({
    interactionRegistry: game.interactions,
    ruleRegistry: game.rules,
  } as Dependencies);

const aidGiven = (game: Game, player: Player): AidGiven[] =>
  game.interactions
    .getByPlayer(player)
    .filter(
      (interaction): interaction is AidGiven => interaction instanceof AidGiven
    );

/** Everybody `player` is helping in a war with `enemy`, by a pact. */
export const helpedAgainst = (
  game: Game,
  player: Player,
  enemy: Player
): Player[] =>
  aidGiven(game, player)
    .filter((aid) => aid.helper() === player && aid.against() === enemy)
    .map((aid) => aid.helped());

/** Whether `player` was called into a war with `enemy` by a pact, and is to stay in it for now. */
export const isHelpingAgainst = (
  game: Game,
  player: Player,
  enemy: Player
): boolean => helpedAgainst(game, player, enemy).length > 0;

/** Forgets what was asked under a pact between two that is over: the next one asks nothing for it. */
export const forgetAid = (game: Game, player: Player, other: Player): void => {
  if (!protects(game, player, other)) {
    aidGiven(game, player)
      .filter((aid) => aid.players().includes(other))
      .forEach((aid) => game.interactions.unregister(aid));
  }
};

/** `enemy` is defeated, so nobody can leave a war with them. */
export const forgetEnemy = (game: Game, enemy: Player): void =>
  game.interactions
    .entries()
    .filter(
      (interaction): interaction is AidGiven =>
        interaction instanceof AidGiven && interaction.against() === enemy
    )
    .forEach((aid) => game.interactions.unregister(aid));

/**
 * Whether an attack on `victim`, at `tiles`, brings in whoever protects them: only one on their own land does. An army of
 *  theirs beaten in somebody else's is their own affair.
 */
export const callsForAid = (victim: Player, tiles: Tile[]): boolean =>
  tiles.some((tile) => holderOf(tile) === victim);

/**
 * `attacker` attacked `victim` at home: whoever has a mutual protection pact with `victim` goes to war with `attacker`,
 *  asked or not. It matters neither who of the two began their war, nor what `attacker` is to them: nobody is held to
 *  have broken a peace, or anything else agreed, with an attacker for it. `struck` is everybody hit by the one attack.
 */
export const comeToAid = (
  game: Game,
  attacker: Player,
  victim: Player,
  struck: Player[] = [victim]
): void => {
  // Nor does a fight with whoever an add-on keeps out of the contest for the world, as a city state, bring others in.
  if (
    attacker === victim ||
    civilizations([attacker, victim], game.rules).length < 2
  ) {
    return;
  }

  const dependencies = dependenciesFor(game);

  protectorsOf(game, victim)
    .filter((protector) => protector !== attacker)
    // One already at war with them has a pact to keep all the same. But whoever is hit first is the one who is helped,
    //  whatever comes to the other in that war after, and two hit at once help each other out of nothing.
    .filter((protector) => {
      if (
        !struck.includes(protector) &&
        !aidGiven(game, protector).some(
          (aid) => aid.players().includes(victim) && aid.against() === attacker
        )
      ) {
        game.interactions.register(
          new AidGiven(protector, victim, attacker, game.rules, game.turn)
        );
      }

      return !atWar(dependencies, protector, attacker);
    })
    .forEach((protector) => {
      game.interactions
        .getByPlayers(protector, attacker)
        .filter(
          (interaction): interaction is Peace =>
            interaction instanceof Peace && interaction.active()
        )
        .forEach((peace) => peace.expire(null));
      game
        .extension(agreements)
        .getByPlayers(protector, attacker)
        .forEach((agreement) =>
          endAgreement(game, agreement, { brokenBy: null, reason: 'war' })
        );

      declareWar(dependencies, protector, attacker, true);

      // After the war, as civilizations that meet without one do so in peace.
      if (!haveMet(dependencies, protector, attacker)) {
        game.interactions.register(
          new Contact(protector, attacker, game.rules, game.turn)
        );
      }

      game.engine.emit('player:came-to-aid', protector, victim, attacker);
    });
};

/**
 * `player` and `enemy` made peace. Where `player` was called on against them, and whoever they were helping is still at
 *  war with them, `player` has gone back on that pact. One who was helped may make peace when they like, and nobody has
 *  to go on helping them then.
 */
export const leaveWar = (game: Game, player: Player, enemy: Player): void =>
  aidGiven(game, player)
    .filter((aid) => aid.against() === enemy)
    .forEach((aid) => {
      const { interactions } = game,
        [helper, helped] = [aid.helper(), aid.helped()];

      interactions.unregister(aid);

      // Whoever was helped has left the war, so nobody is held to it.
      if (helper !== player) {
        return;
      }

      pactsOf(game, helper)
        .filter((agreement) => agreement.players().includes(helped))
        .forEach((agreement) =>
          endAgreement(game, agreement, {
            brokenBy: helper,
            reason: 'broken-off',
          })
        );
    });
