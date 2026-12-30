import {
  cityNameMoves,
  extraCityNames,
} from '@civ-clone/base-civilizations/roster';
import CityName from '@civ-clone/core-civilization/CityName';
import {
  CityNameRegistry,
  instance as cityNameRegistryInstance,
} from '@civ-clone/core-civilization/CityNameRegistry';
import { civilizationTable } from './civilizationTable';
import ownNothing from './ownNothing';

/** Names for anybody's cities, once a civilization has used its own. None is on a civilization's own list. */
export const spareNames: string[] = [
  'Cannae',
  'Cremona',
  'Crete',
  'Cunaxa',
  'Dublin',
  'Issus',
  'Prague',
  'Salamis',
  'Salzburg',
  'Tarsus',
  'Toronto',
  'Geneva',
  'Vilnius',
  'Riga',
  'Zagreb',
  'Sofia',
  'Belgrade',
  'Bratislava',
  'Ljubljana',
  'Tallinn',
  'Reykjavik',
  'Valletta',
  'Wellington',
  'Canberra',
  'Quito',
  'Lima',
  'La Paz',
  'Montevideo',
];

/**
 * City names for the civilizations whose packages register none, the first of each its capital, and names for anybody.
 *  A name two civilizations have goes to the one it belongs to (`cityNameMoves`): Babylon's list has Sumer's cities.
 */
export const registerCityNames = (
  cityNameRegistry: CityNameRegistry = cityNameRegistryInstance
): void => {
  const has = (civilization: unknown): boolean =>
    civilizationTable.some((entry) => entry.civilization === civilization);

  cityNameMoves
    .filter(([, from, to]) => has(from) && has(to))
    .forEach(([name, from]): void =>
      cityNameRegistry
        .filter(
          (entry: CityName): boolean =>
            entry.name() === name && entry.civilization() === from
        )
        .forEach((entry: CityName): void => cityNameRegistry.unregister(entry))
    );

  ownNothing.forEach(([civilization, , names]): void =>
    names.forEach((name: string, index: number): void =>
      cityNameRegistry.register(new CityName(name, civilization, index === 0))
    )
  );

  extraCityNames
    .filter(([civilization]) => has(civilization))
    .forEach(([civilization, names]): void =>
      names.forEach((name: string): void =>
        cityNameRegistry.register(new CityName(name, civilization))
      )
    );

  spareNames.forEach((name): void =>
    cityNameRegistry.register(new CityName(name, null))
  );
};

export default registerCityNames;
