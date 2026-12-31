import City from '@civ-clone/core-city/City';
import Dependencies from '../../lib/Dependencies';
import Detonated from '@civ-clone/base-unit-action-nuclear-attack/Rules/Detonated';
import Effect from '@civ-clone/core-rule/Effect';
import High from '@civ-clone/core-rule/Priorities/High';
import Never from '@civ-clone/core-diplomacy/Expiries/Never';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Vendetta from '@civ-clone/library-diplomacy/Declarations/Vendetta';
import { endPeace } from '../../../unit/lib/breakPeace';
import { hasVendetta } from '@civ-clone/library-diplomacy/lib/holds';

export const getRules = (
  dependencies: Dependencies,
  sparesUnits: (city: City) => boolean = (): boolean => false,
  // Whether the missile was stopped before it went off.
  isStopped: (unit: Unit, tile: Tile) => boolean = (): boolean => false,
  // Told whom it hit, or was sent at, and where.
  struck: (
    attacker: Player,
    victims: Player[],
    tiles: Tile[]
  ) => void = (): void => {}
): Detonated[] => [
  new Detonated(
    'civ3-diplomacy:unit/detonated/vendetta',
    new High(),
    new Effect((unit: Unit, tile: Tile): void => {
      const attacker = unit.player(),
        // One that is stopped was still sent at somebody, but did nothing to whoever is near them.
        area = isStopped(unit, tile) ? [tile] : [tile, ...tile.getNeighbours()],
        victims = new Set<Player>(
          area
            .filter((areaTile: Tile): boolean => {
              const city = dependencies.cityRegistry.getByTile(areaTile);

              return city === null || !sparesUnits(city);
            })
            .flatMap((areaTile: Tile): Player[] => {
              const city = dependencies.cityRegistry.getByTile(areaTile);

              return [
                ...(city === null ? [] : [city.player()]),
                ...dependencies.unitRegistry
                  .getByTile(areaTile)
                  .map((victim: Unit) => victim.player()),
              ];
            })
        );

      victims.delete(attacker);

      victims.forEach((victim: Player) => {
        // Everybody caught in it was attacked, not only whoever it was aimed at.
        endPeace(attacker, victim, dependencies.interactionRegistry);

        if (!hasVendetta(victim, attacker, dependencies.interactionRegistry)) {
          dependencies.interactionRegistry.register(
            new Vendetta(
              victim,
              attacker,
              new Never(),
              dependencies.ruleRegistry
            )
          );
        }
      });

      struck(attacker, [...victims], area);
    })
  ),
];

export default getRules;
