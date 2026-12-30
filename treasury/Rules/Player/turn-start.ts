import { UnitUpkeepGame, unitGold, unitUpkeep } from '../../lib/unitUpkeep';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../Yields';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { unitEntry } from '../../../unit/unitTable';

/** The name the treasury's reports have what the units cost under. */
export const UNIT_UPKEEP = 'unit-upkeep';

/** After the cities' gold is in (the trade rates' `TurnStart` is `High`), a player pays for the units they keep. */
export const getRules = (
  game: UnitUpkeepGame & Pick<Game, 'engine' | 'playerTreasuries'>
): TurnStart[] => [
  new TurnStart(
    'civ3-treasury:player/turn-start/unit-upkeep',
    new Effect((player: Player): void => {
      const upkeep = unitUpkeep(player, game),
        due = unitGold(upkeep);

      if (due === 0) {
        return;
      }

      const treasury = game.playerTreasuries.getByPlayerAndType(player, Gold);

      if (treasury.value() >= due) {
        treasury.subtract(new Gold(due, UNIT_UPKEEP));

        return;
      }

      // How many units go when the gold runs out isn't known: ours is one a turn, the one that cost the least to make.
      const [lost] = [...upkeep.paidFor].sort(
        (a, b) => (unitEntry(a)?.cost ?? 0) - (unitEntry(b)?.cost ?? 0)
      );

      treasury.set(0);
      game.engine.emit('city:unit-unsupported', lost.city(), lost);
      lost.destroy();
    })
  ),
];

export default getRules;
