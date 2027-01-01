import {
  callsForAid,
  comeToAid,
  forgetAid,
  forgetEnemy,
  isHelpingAgainst,
  leaveWar,
} from '../lib/protection';
import Agreement from '@civ-clone/core-agreement/Agreement';
import AgreementEnded from '@civ-clone/core-agreement/Rules/AgreementEnded';
import Defeated from '@civ-clone/core-player/Rules/Defeated';
import MayNegotiate from '@civ-clone/library-diplomacy/Rules/Player/MayNegotiate';
import isHuman from '../../difficulty/isHuman';
import Action from '@civ-clone/core-unit/Action';
import BattleFought from '@civ-clone/base-unit-action-attack/Rules/BattleFought';
import Bombarded from '../../bombard/Rules/Bombarded';
import Lost from '@civ-clone/core-city/Rules/Lost';
import City from '@civ-clone/core-city/City';
import Created from '@civ-clone/core-diplomacy/Rules/Interaction/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import High from '@civ-clone/core-rule/Priorities/High';
import Interaction from '@civ-clone/core-diplomacy/Interaction';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import Retreated from '@civ-clone/base-unit-action-attack/Rules/Retreated';
import Taken from '../../unit/Rules/Unit/Taken';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { hidesNationality } from '../../unit/lib/nationality';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isRevolt } from '@civ-clone/base-territory/Revolt';

/** What brings in whoever has a mutual protection pact with somebody: any attack on them at home (`lib/protection`). */
export const getRules = (
  game: Game
): (
  | AgreementEnded
  | BattleFought
  | Bombarded
  | Created
  | Defeated
  | Lost
  | MayNegotiate
  | Retreated
  | Taken
)[] => {
  const attacked = (attacker: Player, victim: Player, tile: Tile): void => {
      if (callsForAid(victim, [tile])) {
        comeToAid(game, attacker, victim);
      }
    },
    // As one that hides whose it is can fight without a war, nobody can say who was attacked, or by whom. But for a city.
    battle = (one: Unit, other: Unit, action: Action): void => {
      const attacker = action.unit(),
        defender = attacker === one ? other : one,
        tile = action.to();

      if (
        game.cities.getByTile(tile) !== null ||
        ![attacker, defender].some(hidesNationality)
      ) {
        attacked(attacker.player(), defender.player(), tile);
      }
    };

  return [
    new BattleFought(
      'civ3-diplomacy:unit/battle-fought/protection',
      new Effect((winner: Unit, loser: Unit, action: Action): void =>
        battle(winner, loser, action)
      )
    ),
    // Nor is it one where nobody could defend themselves.
    new Taken(
      'civ3-diplomacy:unit/taken/protection',
      new Criterion((unit: Unit, by: Unit): boolean =>
        [unit, by].every((one) => !hidesNationality(one))
      ),
      new Effect((unit: Unit, by: Unit): void =>
        attacked(by.player(), unit.player(), unit.tile())
      )
    ),
    // Which isn't a battle fought, as nobody won.
    new Retreated(
      'civ3-diplomacy:unit/retreated/protection',
      new Effect((unit: Unit, from: Unit, to: Tile, action: Action): void =>
        battle(unit, from, action)
      )
    ),
    // Whatever comes of it, and before anything on the tile is lost.
    new Bombarded(
      'civ3-diplomacy:unit/bombarded/protection',
      new High(),
      new Effect((unit: Unit, tile: Tile): void => {
        const city = game.cities.getByTile(tile),
          units = game.units.getByTile(tile),
          there = [
            ...(city === null ? [] : [city.player()]),
            ...units
              .filter((other) => !hidesNationality(other))
              .map((other) => other.player()),
          ],
          // With nobody there, it's what they've built that is hit.
          holder = holderOf(tile);

        if (city !== null || !hidesNationality(unit)) {
          new Set(
            city === null && units.length === 0 && holder !== null
              ? [holder]
              : there
          ).forEach((victim) => attacked(unit.player(), victim, tile));
        }
      })
    ),
    // One with nobody in it falls, or is destroyed, without a battle.
    new Lost(
      'civ3-diplomacy:city/lost/protection',
      new Criterion(
        (
          city: City,
          loser: Player,
          by: Player | null,
          cause: unknown
        ): boolean => by !== null && !isRevolt(cause)
      ),
      new Effect((city: City, loser: Player, by: Player | null): void =>
        comeToAid(game, by!, loser)
      )
    ),
    new Created(
      'civ3-diplomacy:interaction/created/leaves-war',
      new Criterion(
        (interaction: Interaction): boolean => interaction instanceof Peace
      ),
      new Effect((interaction: Interaction): void => {
        const [player, other] = interaction.players();

        leaveWar(game, player, other);
        leaveWar(game, other, player);
      })
    ),
    // A computer player stays in a war it was called into for as long as its pact asks. A person may still talk one of
    //  them out of it.
    new MayNegotiate(
      'civ3-diplomacy:player/may-negotiate/keeps-its-pact',
      new Criterion(
        (player: Player, other: Player): boolean =>
          ![player, other].some((one) => isHuman(one, game.clients)) &&
          (isHelpingAgainst(game, player, other) ||
            isHelpingAgainst(game, other, player))
      ),
      new Effect((): boolean => false)
    ),
    new AgreementEnded(
      'civ3-diplomacy:agreement/ended/forget-aid',
      new Effect((agreement: Agreement): void => {
        const [player, other] = agreement.players();

        forgetAid(game, player, other);
      })
    ),
    new Defeated(
      'civ3-diplomacy:player/defeated/forget-aid',
      new Effect((player: Player): void => forgetEnemy(game, player))
    ),
  ];
};

export default getRules;
