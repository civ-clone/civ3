import Dependencies from './Dependencies';
import DiplomatAudience from '../Records/DiplomatAudience';
import Negotiation from '@civ-clone/core-diplomacy/Negotiation';
import Player from '@civ-clone/core-player/Player';

type Request = { asker: Player; host: Player; turn: number };

const requests = new WeakMap<object, Request[]>(),
  audiences = new WeakMap<Negotiation, boolean>(),
  recorded = new WeakMap<Negotiation, boolean>();

const pending = (dependencies: Dependencies): Request[] => {
  const turn = dependencies.turn.value(),
    current = (requests.get(dependencies.interactionRegistry) ?? []).filter(
      (request: Request): boolean => request.turn === turn
    );

  requests.set(dependencies.interactionRegistry, current);

  return current;
};

/** `asker`'s Diplomat has asked to meet `host`'s leader. Asked twice before the talks, it is still one audience. */
export const audienceAsked = (
  dependencies: Dependencies,
  asker: Player,
  host: Player
): void => {
  const current = pending(dependencies);

  if (
    current.some(
      (request: Request): boolean =>
        request.asker === asker && request.host === host
    )
  ) {
    return;
  }

  current.push({ asker, host, turn: dependencies.turn.value() });
};

/**
 * Whether `negotiation`, a meeting the computer player leads, is the audience the other player's Diplomat asked for.
 *  Settled the first time it's asked of a negotiation, which takes the request up, and the same from then on.
 */
export const diplomatAudience = (
  dependencies: Dependencies,
  negotiation: Negotiation
): boolean => {
  const known = audiences.get(negotiation);

  if (known !== undefined) {
    return known;
  }

  // Settled before, in a game since saved and loaded.
  if (audienceRecordOf(dependencies, negotiation) !== null) {
    audiences.set(negotiation, true);

    return true;
  }

  const [host, asker] = negotiation.players(),
    current = pending(dependencies),
    index = current.findIndex(
      (request: Request): boolean =>
        request.asker === asker && request.host === host
    );

  if (index !== -1) {
    current.splice(index, 1);

    dependencies.interactionRegistry.register(
      new DiplomatAudience(
        host,
        asker,
        negotiation,
        dependencies.ruleRegistry,
        dependencies.turn
      )
    );
  }

  audiences.set(negotiation, index !== -1);

  return index !== -1;
};

/**
 * Whether `negotiation`, a meeting held and registered, was a Diplomat's audience, as its record says. Kept once known:
 *  the record is registered as the meeting begins, before the meeting itself, and never removed, so the answer for a
 *  meeting in the history doesn't change, and the meeting clock needn't search for it again each time it's worked out.
 */
export const wasAudience = (
  dependencies: Dependencies,
  negotiation: Negotiation
): boolean => {
  const known = recorded.get(negotiation);

  if (known !== undefined) {
    return known;
  }

  const answer = audienceRecordOf(dependencies, negotiation) !== null;

  recorded.set(negotiation, answer);

  return answer;
};

/** The record that `negotiation` was a Diplomat's audience, if it was one. */
export const audienceRecordOf = (
  dependencies: Dependencies,
  negotiation: Negotiation
): DiplomatAudience | null =>
  (dependencies.interactionRegistry
    .getByPlayers(...negotiation.players())
    .find(
      (interaction): boolean =>
        interaction instanceof DiplomatAudience &&
        interaction.negotiation() === negotiation
    ) as DiplomatAudience | undefined) ?? null;

export default diplomatAudience;
