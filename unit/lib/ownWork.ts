import { Game, defaultGame } from '@civ-clone/core-game';

/**
 * Has `game` know how the work its units begin is finished. Each action says so to the default game alone, as it is
 *  loaded, and what is owed to a game's units is in that game: without this nothing there could finish it.
 */
export const knowWork = ({ pendingEffects }: Game): void => {
  const known = defaultGame.pendingEffects;

  if (pendingEffects === known) {
    return;
  }

  known
    .handlers()
    .filter((handler) => !pendingEffects.handlers().includes(handler))
    .forEach((handler) =>
      pendingEffects.handler(handler, (effect, ...context) =>
        // It isn't owed there, so this only finishes it.
        known.discharge(effect, ...context)
      )
    );
};

export default knowWork;
