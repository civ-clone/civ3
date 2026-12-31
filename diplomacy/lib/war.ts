import { AttitudeLevel } from './attitude';
import { atWar } from './standing';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import Dependencies from './Dependencies';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import War from '@civ-clone/base-diplomacy-declaration-war/War';

// When wars between civilizations start and end. How the original decides either was never published: players report that
//  nobody talks for about five turns after a war starts, and that strength, feelings and luck all count. These numbers
//  are mine, but for the peace, which the original's treaties hold for twenty turns.

/** How many turns from the start of a war a computer player won't talk to whoever it is at war with. */
export const NO_TALKS_FOR = 5;

/** From how many turns a computer player only carries on with a war it is winning easily. */
export const LONG_WAR = 20;

/** How many turns a computer player keeps a peace that was signed. */
export const PEACE_HOLDS_FOR = 20;

/**
 * How many times as strong as somebody a computer player has to be to start a war with them, by how it feels about them. The
 *  advisors call 1.2 times strong. Computer players trade so much that most of them are gracious to each other.
 */
export const STRONG_ENOUGH_TO_START: Record<AttitudeLevel, number> = {
  furious: 0,
  annoyed: 0.8,
  cautious: 1,
  polite: 1.2,
  gracious: 1.5,
};

/** How many times as strong as the other side a computer player has to be to carry on with a long war. */
export const STRONG_ENOUGH_TO_CARRY_ON = 2;

type Registries = Pick<Dependencies, 'interactionRegistry' | 'turn'>;

const latest = (turns: number[]): number | null =>
  turns.length === 0 ? null : Math.max(...turns);

/** The turn the war the two are at began: as it was declared, or a peace between them was broken. */
const warBegan = (
  { interactionRegistry }: Registries,
  player: Player,
  other: Player
): number | null =>
  latest(
    interactionRegistry
      .getByPlayers(player, other)
      .flatMap((interaction) =>
        interaction instanceof War
          ? [interaction.when()]
          : interaction instanceof Peace && !interaction.active()
          ? [interaction.expiry().expiry()]
          : []
      )
  );

/** How many turns the two have been at war: from when they met, if they met at it. `null` if they aren't. */
export const turnsAtWar = (
  dependencies: Dependencies,
  player: Player,
  other: Player
): number | null => {
  if (!atWar(dependencies, player, other)) {
    return null;
  }

  const began =
    warBegan(dependencies, player, other) ??
    latest(
      dependencies.interactionRegistry
        .getByPlayers(player, other)
        .filter((interaction) => interaction instanceof Contact)
        .map((interaction) => interaction.when())
    );

  return began === null ? 0 : dependencies.turn.value() - began;
};

/** Whether the war the two are at has only just begun, too soon to talk about. One they met at isn't. */
export const tooSoonToTalk = (
  dependencies: Dependencies,
  player: Player,
  other: Player
): boolean => {
  const began = atWar(dependencies, player, other)
    ? warBegan(dependencies, player, other)
    : null;

  return began !== null && dependencies.turn.value() - began < NO_TALKS_FOR;
};

/** Whether the two signed a peace, to end a war rather than as they met, so lately that a computer player still keeps it. */
export const peaceHolds = (
  { interactionRegistry, turn }: Registries,
  player: Player,
  other: Player
): boolean => {
  const signed = interactionRegistry
      .getByPlayers(player, other)
      .filter(
        (interaction): interaction is Peace => interaction instanceof Peace
      ),
    current = signed.find((peace) => peace.active());

  return (
    signed.length > 1 &&
    current !== undefined &&
    turn.value() - current.when() < PEACE_HOLDS_FOR
  );
};
