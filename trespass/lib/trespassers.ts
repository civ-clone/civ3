import { Land, Naval } from '../../unit/Types';
import { atWar, haveMet } from '../../diplomacy/lib/standing';
import { ArmyUnit } from '../../unit/Units';
import Dependencies from '../../diplomacy/lib/Dependencies';
import { Game } from '@civ-clone/core-game';
import { SightGame, canSee } from '../../bombard/lib/sight';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { IBuildable } from '@civ-clone/core-city-build/Buildable';
import Player from '@civ-clone/core-player/Player';
import ToldToLeave from '../Records/ToldToLeave';
import Unit from '@civ-clone/core-unit/Unit';
import { hidesNationality } from '../../unit/lib/nationality';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isFightingUnit } from '../../mobilisation/lib/military';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';
import letsThrough from '@civ-clone/base-deal-term-right-of-passage/letsThrough';

export type TrespassGame = Pick<
  Game,
  'extension' | 'interactions' | 'rules' | 'transports' | 'units'
>;

/** Whether `player`'s units are on `holder`'s land without leave: the two know each other, aren't at war, and agreed nothing. */
export const needsLeave = (
  holder: Player,
  player: Player,
  game: Pick<Game, 'extension' | 'interactions'>
): boolean => {
  const dependencies = {
    interactionRegistry: game.interactions,
  } as Dependencies;

  return (
    holder !== player &&
    !isBarbarian(holder) &&
    !isBarbarian(player) &&
    haveMet(dependencies, holder, player) &&
    !atWar(dependencies, holder, player) &&
    !letsThrough(game, holder, player)
  );
};

/**
 * `player`'s units on the land or the waters of each who hasn't let them through. Those aboard go with their ship, aircraft
 *  overhead are nobody's business, nobody can say whose a Privateer is, and a submarine is found before it's spoken of.
 */
export const trespassersByHolder = (
  player: Player,
  game: TrespassGame
): Map<Player, Unit[]> => {
  const found = new Map<Player, Unit[]>();

  game.units.getByPlayer(player).forEach((unit) => {
    const holder = unit.destroyed() ? null : holderOf(unit.tile());

    if (
      holder === null ||
      holder === player ||
      !(unit instanceof Land || unit instanceof Naval) ||
      hidesNationality(unit) ||
      !isSeenBy(unit, holder, game.rules) ||
      game.transports.hasUnit(unit)
    ) {
      return;
    }

    found.set(holder, [...(found.get(holder) ?? []), unit]);
  });

  [...found.keys()]
    .filter((holder) => !needsLeave(holder, player, game))
    .forEach((holder) => found.delete(holder));

  return found;
};

export const trespassersOn = (
  holder: Player,
  player: Player,
  game: TrespassGame
): Unit[] => trespassersByHolder(player, game).get(holder) ?? [];

/** Those of them `holder` has in sight, which are all it can know of. */
export const trespassersSeen = (
  holder: Player,
  player: Player,
  game: TrespassGame & SightGame
): Unit[] =>
  trespassersOn(holder, player, game).filter((unit) =>
    canSee(holder, unit.tile(), game)
  );

/** Whether `unit`, or anybody it carries, could fight: an army by who is in it. */
export const isArmed = (unit: Unit, game: Pick<Game, 'transports'>): boolean =>
  isFightingUnit(unit.sourceClass() as unknown as IBuildable) ||
  (unit instanceof ArmyUnit && unit.attack().value() > 0) ||
  game.transports
    .getByTransport(unit as unknown as ITransport)
    .some((manifest) => isArmed(manifest.unit(), game));

export const toldToLeave = (
  holder: Player,
  player: Player,
  { interactions }: Pick<Game, 'interactions'>
): ToldToLeave | null =>
  interactions
    .getByPlayers(holder, player)
    .find(
      (interaction): interaction is ToldToLeave =>
        interaction instanceof ToldToLeave && interaction.holder() === holder
    ) ?? null;
